"use client";

import { XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { FailureAlert, UnknownOutcomeAlert } from "@/components/chat/chat-alerts";
import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessage } from "@/components/chat/chat-message";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useChatStore } from "@/lib/chat/store";

const CHIPS = [
  "What time is check-in and check-out?",
  "How much is a room per night?",
  "I'd like to book a room",
];

/** Three dots, with an explanation when a reply takes a while. */
function Typing() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 15_000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="space-y-2">
      <div className="flex gap-1.5 py-2" aria-hidden>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-2 rounded-full bg-muted-foreground/60 motion-safe:animate-pulse"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
      {slow && (
        <p className="text-xs text-muted-foreground">
          Still working. Checking rooms and prices can take a moment.
        </p>
      )}
    </div>
  );
}

function NewChat({
  focusComposer,
  confirming,
  setConfirming,
}: {
  focusComposer: () => void;
  confirming: boolean;
  setConfirming: (value: boolean) => void;
}) {
  const busy = useChatStore((s) => s.phase !== "idle");
  const newChat = useChatStore((s) => s.newChat);
  const empty = useChatStore((s) => s.messages.length === 0 && !s.sessionId && !s.unknown);

  return (
    <>
      <Button
        variant="ghost"
        className="h-10 px-3"
        disabled={busy || empty}
        aria-expanded={confirming}
        onClick={() => setConfirming(!confirming)}
      >
        New chat
      </Button>
      {confirming && !busy && (
        <div className="absolute inset-x-0 top-full z-10 border-b bg-popover p-4">
          <p className="text-sm">
            Start a new chat? This clears the conversation from this tab. The hotel keeps a record of
            it.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              className="h-11 px-5"
              onClick={() => {
                newChat();
                setConfirming(false);
                requestAnimationFrame(focusComposer);
              }}
            >
              Start new chat
            </Button>
            <Button
              autoFocus
              variant="outline"
              className="h-11 px-5"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

function RestoreFailed({
  focusComposer,
  confirmNewChat,
}: {
  focusComposer: () => void;
  confirmNewChat: () => void;
}) {
  const unknown = useChatStore((s) => s.unknown !== null);
  const restore = useChatStore((s) => s.restore);
  const newChat = useChatStore((s) => s.newChat);
  return (
    <Alert>
      <AlertDescription className="space-y-3">
        <p>We couldn&apos;t load your previous conversation.</p>
        <div className="flex flex-wrap gap-2">
          <Button className="h-11 px-5" onClick={() => void restore()}>
            Try again
          </Button>
          <Button
            variant="outline"
            className="h-11 px-5"
            onClick={() => {
              // Clearing would also drop an unknown-outcome warning.
              if (unknown) return confirmNewChat();
              newChat();
              requestAnimationFrame(focusComposer);
            }}
          >
            Start new chat
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}

function messageElement(box: HTMLElement, id: number): HTMLElement | null {
  return box.querySelector<HTMLElement>(`[data-message="${id}"]`);
}

/** Scroll the transcript only (never the page) to the start of a message. */
function showStart(box: HTMLElement, id: number) {
  const target = messageElement(box, id);
  if (target) box.scrollTop = target.offsetTop - 12;
}

export function ChatPanel({
  inputRef,
  onNavigate,
}: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  onNavigate: () => void;
}) {
  const messages = useChatStore((s) => s.messages);
  const phase = useChatStore((s) => s.phase);
  const failure = useChatStore((s) => s.failure);
  const unknown = useChatStore((s) => s.unknown);
  const notice = useChatStore((s) => s.notice);
  const restoreFailed = useChatStore((s) => s.restoreFailed);
  const sessionId = useChatStore((s) => s.sessionId);
  const restored = useChatStore((s) => s.restored);
  const send = useChatStore((s) => s.send);
  const restore = useChatStore((s) => s.restore);

  // Fetch history when the panel is first opened, not on every page load.
  useEffect(() => {
    void restore();
  }, [restore]);

  const [confirmingNew, setConfirmingNew] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const lastMessage = messages.at(-1);
  const lastReplyId = messages.findLast((m) => m.role === "model")?.id ?? 0;
  /** Replies that already existed when the panel opened. */
  const [openedAt] = useState(lastReplyId);
  const [seenId, setSeenId] = useState(lastReplyId);
  const hasNewReply = lastReplyId > seenId;

  function onScroll() {
    const box = log.current;
    if (!box) return;
    nearBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    const reply = messageElement(box, lastReplyId);
    if (reply && reply.offsetTop < box.scrollTop + box.clientHeight) setSeenId(lastReplyId);
  }

  // On opening: the start of the latest reply, otherwise the end.
  useEffect(() => {
    const box = log.current;
    if (!box) return;
    const last = useChatStore.getState().messages.at(-1);
    if (last?.role === "model") showStart(box, last.id);
    else box.scrollTop = box.scrollHeight;
  }, []);

  useEffect(() => {
    const box = log.current;
    if (!box || !lastMessage) return;
    if (failure) {
      showStart(box, failure.messageId);
    } else if (lastMessage.role === "user") {
      box.scrollTop = box.scrollHeight;
      nearBottom.current = true;
    } else if (nearBottom.current && lastMessage.role === "model") {
      showStart(box, lastMessage.id);
      const frame = requestAnimationFrame(() => setSeenId(lastMessage.id));
      return () => cancelAnimationFrame(frame);
    }
  }, [lastMessage, failure, phase, unknown]);

  const focusComposer = () => inputRef.current?.focus();
  const waitingForHistory = Boolean(sessionId && !restored);
  const empty = messages.length === 0 && !unknown && !waitingForHistory;

  const announcement =
    phase === "sending"
      ? "Assistant is typing"
      : lastMessage?.role === "model" && !lastMessage.restored && lastMessage.id > openedAt
        ? `Assistant: ${lastMessage.text}`
        : "";

  return (
    <div data-chat-panel className="flex min-h-0 flex-1 flex-col">
      <div className="relative flex items-center gap-1 border-b py-2 pr-2 pl-4">
        <div className="min-w-0 flex-1">
          <DialogTitle className="leading-5 font-bold">Chat with The Cove House</DialogTitle>
          <p className="text-xs text-muted-foreground">Automated assistant</p>
        </div>
        <NewChat
          focusComposer={focusComposer}
          confirming={confirmingNew}
          setConfirming={setConfirmingNew}
        />
        <DialogClose render={<Button variant="ghost" className="size-10" aria-label="Close chat" />}>
          <XIcon aria-hidden />
        </DialogClose>
      </div>

      <div role="status" className="sr-only">
        {announcement}
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={log}
          role="region"
          aria-label="Conversation"
          tabIndex={0}
          onScroll={onScroll}
          className="relative flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          {notice && <p className="text-center text-xs text-muted-foreground">{notice}</p>}

          {waitingForHistory && !restoreFailed && (
            <div className="space-y-3" aria-busy="true">
              <span className="sr-only">Loading your conversation</span>
              <Skeleton className="ml-auto h-10 w-2/3" />
              <Skeleton className="h-20 w-full" />
            </div>
          )}

          {empty && (
            <div className="space-y-3">
              <p className="text-sm leading-6">
                Hello. Ask about the hotel, check rooms and prices, or book your stay.
              </p>
              <div className="flex flex-col items-start gap-2">
                {CHIPS.map((chip) => (
                  <Button
                    key={chip}
                    variant="outline"
                    className="h-auto min-h-11 px-4 py-2 text-start font-medium whitespace-normal"
                    onClick={() => {
                      void send(chip);
                      focusComposer();
                    }}
                  >
                    {chip}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} data-message={message.id} className="space-y-3">
              <ChatMessage message={message} />
              {failure?.messageId === message.id && (
                <FailureAlert
                  result={failure.result}
                  focusComposer={focusComposer}
                  onNavigate={onNavigate}
                />
              )}
            </div>
          ))}

          {phase === "sending" && <Typing />}
          {restoreFailed && (
            <RestoreFailed
              focusComposer={focusComposer}
              confirmNewChat={() => setConfirmingNew(true)}
            />
          )}
          {unknown && (!waitingForHistory || restoreFailed) && (
            <UnknownOutcomeAlert focusComposer={focusComposer} onNavigate={onNavigate} />
          )}
        </div>

        {hasNewReply && (
          <Button
            variant="outline"
            className="absolute bottom-2 left-1/2 h-10 -translate-x-1/2 px-4"
            onClick={() => {
              if (log.current) showStart(log.current, lastReplyId);
              setSeenId(lastReplyId);
              log.current?.focus({ preventScroll: true });
            }}
          >
            New reply
          </Button>
        )}
      </div>

      <ChatComposer inputRef={inputRef} />
    </div>
  );
}
