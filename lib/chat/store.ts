"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { fetchChatHistory, sendChatMessage } from "@/lib/chat/client";
import { getStorage } from "@/lib/session-storage";
import type { ChatHistoryMessage, ChatMessage, ChatSendFailure } from "@/types/chat";

const RESTARTED =
  "The assistant has started a new conversation and can't see the messages above.";
const GONE = "Your previous conversation is no longer available.";

interface Pending {
  text: string;
}

interface ChatStore {
  // Persisted in sessionStorage. Never message history or booking cards.
  sessionId: string | null;
  /** Exchanges we know Django stored for this session. */
  serverUserCount: number;
  /** Unconfirmed texts the guest moved on from; Django may still store them. */
  abandoned: string[];
  inFlight: Pending | null;
  /** A message whose outcome is unknown. Locks the composer. */
  unknown: Pending | null;

  // In memory.
  messages: ChatMessage[];
  draft: string;
  open: boolean;
  /** Something arrived while the panel was closed. */
  unread: "reply" | "problem" | null;
  hydrated: boolean;
  /** History has been loaded (or there was none to load). */
  restored: boolean;
  restoreFailed: boolean;
  /** History was read at least once without finding the missing reply. */
  checked: boolean;
  /** The last check could not read history. */
  checkFailed: boolean;
  notice: string | null;
  failure: { messageId: number; result: ChatSendFailure } | null;
  phase: "idle" | "restoring" | "sending" | "checking";

  setDraft: (draft: string) => void;
  setOpen: (open: boolean) => void;
  send: (text: string, options?: { fromComposer?: boolean }) => Promise<void>;
  /** Only for failures where Django certainly processed nothing. */
  retry: () => Promise<void>;
  /** Put the failed text back in the composer. Sends nothing. */
  editFailed: () => void;
  restore: () => Promise<void>;
  checkForReply: () => Promise<void>;
  keepChatting: () => void;
  newChat: () => void;
}

// A counter: crypto.randomUUID is missing on plain-HTTP LAN addresses.
let nextId = 1;

function message(
  role: ChatMessage["role"],
  text: string,
  extra?: Partial<ChatMessage>,
): ChatMessage {
  return { id: nextId++, role, text, status: "sent", ...extra };
}

function userTexts(history: ChatHistoryMessage[]): string[] {
  return history.filter((m) => m.role === "user").map((m) => m.text);
}

/** History can only settle an outcome positively; absence proves nothing. */
function isStored(
  history: ChatHistoryMessage[],
  pending: Pending,
  knownCount: number,
  abandoned: string[],
): boolean {
  const texts = userTexts(history);
  // An identical abandoned message stored late must not count as this one.
  const earlier = abandoned.filter((text) => text === pending.text).length;
  return texts.length > knownCount + earlier && texts.at(-1)?.trim() === pending.text;
}

function pendingBubble(pending: Pending): ChatMessage {
  return message("user", pending.text, { status: "failed", restored: true });
}

/** History has no booking objects, so carry over the cards already on screen. */
function withCards(history: ChatHistoryMessage[], onScreen: ChatMessage[]): ChatMessage[] {
  const cards = onScreen.filter((m) => m.booking);
  const last = history.length - 1;
  const messages = history.map((m, i) => {
    const at = m.role === "model" ? cards.findIndex((card) => card.text === m.text) : -1;
    const [card] = at < 0 ? [] : cards.splice(at, 1);
    // The recovered reply is new to the guest, so it is announced.
    return message(m.role, m.text, {
      restored: !(i === last && m.role === "model"),
      booking: card?.booking,
    });
  });
  // Cards from an earlier session are not in this history; keep them on top.
  return [...cards, ...messages];
}

const emptyChat = {
  sessionId: null,
  serverUserCount: 0,
  abandoned: [] as string[],
  inFlight: null,
  unknown: null,
  messages: [] as ChatMessage[],
  draft: "",
  restored: true,
  restoreFailed: false,
  checked: false,
  checkFailed: false,
  notice: null,
  failure: null,
};

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      ...emptyChat,
      open: false,
      unread: null,
      hydrated: false,
      phase: "idle",

      setDraft: (draft) => set({ draft }),
      setOpen: (open) => set(open ? { open, unread: null } : { open }),

      send: async (raw, options) => {
        // Read and set synchronously: this is the double-submit guard.
        const state = get();
        const text = raw.trim();
        if (
          !state.hydrated ||
          state.phase !== "idle" ||
          state.unknown ||
          !text ||
          (state.sessionId && !state.restored)
        ) {
          return;
        }
        const sentId = state.sessionId;
        const outgoing = message("user", text, { status: "sending" });
        set({
          phase: "sending",
          inFlight: { text },
          messages: [...state.messages, outgoing],
          failure: null,
          notice: null,
          ...(options?.fromComposer ? { draft: "" } : null),
        });

        const result = await sendChatMessage(text, sentId);

        const messages = get().messages.map((m): ChatMessage =>
          m.id === outgoing.id ? { ...m, status: result.ok ? "sent" : "failed" } : m,
        );
        if (result.ok) {
          const continued = result.session_id === sentId;
          if (sentId && !continued) {
            const at = messages.findIndex((m) => m.id === outgoing.id);
            if (at > 0) messages.splice(at, 0, message("notice", RESTARTED));
          }
          set({
            phase: "idle",
            inFlight: null,
            restored: true,
            sessionId: result.session_id,
            serverUserCount: continued ? get().serverUserCount + 1 : 1,
            abandoned: continued ? get().abandoned : [],
            messages: [...messages, message("model", result.reply, { booking: result.booking })],
            unread: get().open ? null : "reply",
          });
          return;
        }
        set({
          unread: get().open ? null : "problem",
          phase: "idle",
          // A reload aborts the request and lands here just before unload. With
          // no session nothing can have been booked, so keep the text to put
          // back in the composer after the reload.
          inFlight: !sentId && result.kind === "unavailable" ? { text } : null,
          messages,
          ...(result.kind === "unknown_outcome"
            ? { unknown: { text }, checked: false, checkFailed: false }
            : { failure: { messageId: outgoing.id, result } }),
        });
      },

      retry: async () => {
        const { failure, messages, phase } = get();
        const failed = messages.find((m) => m.id === failure?.messageId);
        if (!failure || !failed || phase !== "idle") return;
        const { result } = failure;
        const safe =
          result.kind === "rate_limited" ||
          result.kind === "unavailable" ||
          (result.kind === "assistant_error" && !result.maybeProcessed);
        if (!safe) return;
        set({ failure: null, messages: messages.filter((m) => m.id !== failed.id) });
        await get().send(failed.text);
      },

      editFailed: () => {
        const { failure, messages } = get();
        const failed = messages.find((m) => m.id === failure?.messageId);
        if (!failure || !failed) return;
        // A rejected message was never processed, so its bubble can go.
        const rejected = failure.result.kind === "invalid";
        set({
          draft: failed.text,
          failure: null,
          messages: rejected ? messages.filter((m) => m.id !== failed.id) : messages,
        });
      },

      restore: async () => {
        const { sessionId, phase, restored } = get();
        if (!sessionId || restored || phase !== "idle") return;
        set({ phase: "restoring", restoreFailed: false });
        const result = await fetchChatHistory(sessionId);
        const { unknown, serverUserCount, abandoned } = get();

        if (!result.ok) {
          if (result.kind === "not_found") {
            // Keep any unknown-outcome warning: the booking may still exist.
            set({
              phase: "idle",
              restored: true,
              sessionId: null,
              serverUserCount: 0,
              abandoned: [],
              checked: true,
              notice: GONE,
              messages: unknown ? [pendingBubble(unknown)] : [],
            });
          } else {
            set({ phase: "idle", restoreFailed: true });
          }
          return;
        }

        const messages = result.messages.map((m) => message(m.role, m.text, { restored: true }));
        if (unknown && !isStored(result.messages, unknown, serverUserCount, abandoned)) {
          // Leave the count alone so a later check can still match.
          set({ phase: "idle", restored: true, messages: [...messages, pendingBubble(unknown)] });
          return;
        }
        set({
          phase: "idle",
          restored: true,
          unknown: null,
          serverUserCount: userTexts(result.messages).length,
          abandoned: [],
          messages,
        });
      },

      checkForReply: async () => {
        const { sessionId, unknown, phase } = get();
        if (!sessionId || !unknown || phase !== "idle") return;
        set({ phase: "checking", checkFailed: false });
        const result = await fetchChatHistory(sessionId);
        const { serverUserCount, abandoned, restored, messages } = get();

        if (!result.ok) {
          if (result.kind === "not_found") {
            set({
              phase: "idle",
              restored: true,
              restoreFailed: false,
              checked: true,
              sessionId: null,
              serverUserCount: 0,
              abandoned: [],
              notice: GONE,
              messages: restored ? messages : [pendingBubble(unknown)],
            });
          } else {
            set({ phase: "idle", checkFailed: true });
          }
          return;
        }
        if (isStored(result.messages, unknown, serverUserCount, abandoned)) {
          set({
            phase: "idle",
            restored: true,
            restoreFailed: false,
            unknown: null,
            serverUserCount: userTexts(result.messages).length,
            abandoned: [],
            messages: withCards(result.messages, messages),
            unread: get().open ? null : "reply",
          });
          return;
        }
        set({
          phase: "idle",
          checked: true,
          // After a failed restore this read is also the restore.
          ...(restored
            ? null
            : {
                restored: true,
                restoreFailed: false,
                messages: [
                  ...result.messages.map((m) => message(m.role, m.text, { restored: true })),
                  pendingBubble(unknown),
                ],
              }),
        });
      },

      keepChatting: () => {
        const { unknown, phase, sessionId, abandoned } = get();
        if (!unknown || phase !== "idle") return;
        set({ unknown: null, abandoned: sessionId ? [...abandoned, unknown.text] : [] });
      },

      newChat: () => {
        if (get().phase !== "idle") return;
        set(emptyChat);
      },
    }),
    {
      name: "cove-house-chat-v1",
      storage: createJSONStorage(getStorage),
      skipHydration: true,
      partialize: (state) => ({
        sessionId: state.sessionId,
        serverUserCount: state.serverUserCount,
        abandoned: state.abandoned,
        inFlight: state.inFlight,
        unknown: state.unknown,
      }),
    },
  ),
);

/** Read persisted state once per page load. */
export async function hydrateChatStore(): Promise<void> {
  if (useChatStore.getState().hydrated) return;
  try {
    await useChatStore.persist?.rehydrate();
  } catch {
    // Unreadable storage: start fresh.
  }
  const state = useChatStore.getState();
  if (state.hydrated) return;
  const { sessionId, inFlight, unknown } = state;
  // The page was reloaded while a message was being sent.
  const interrupted = inFlight && sessionId ? inFlight : unknown;
  useChatStore.setState({
    hydrated: true,
    restored: !sessionId,
    inFlight: null,
    unknown: interrupted,
    // With no session there is nothing to check, so offer a way out at once.
    checked: Boolean(interrupted && !sessionId),
    draft: inFlight && !sessionId ? inFlight.text : state.draft,
    messages:
      interrupted && !sessionId ? [pendingBubble(interrupted)] : state.messages,
  });
}
