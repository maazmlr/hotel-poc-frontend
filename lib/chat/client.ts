import type { ChatHistoryResult, ChatSendResult } from "@/types/chat";

/** Longer than the route handler's 90 s Django timeout. */
const SEND_TIMEOUT_MS = 105_000;
const HISTORY_TIMEOUT_MS = 15_000;

const FAILURE_KINDS = ["invalid", "rate_limited", "unavailable", "assistant_error", "unknown_outcome"];

async function post(url: string, payload: unknown, timeoutMs: number): Promise<unknown> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  return res.json();
}

/** Send one chat message. Never retries. */
export async function sendChatMessage(
  message: string,
  sessionId: string | null,
): Promise<ChatSendResult> {
  // With a session, a lost response may hide a completed booking or cancellation.
  const lost: ChatSendResult = { ok: false, kind: sessionId ? "unknown_outcome" : "unavailable" };
  try {
    const body = (await post(
      "/api/chat",
      sessionId ? { message, session_id: sessionId } : { message },
      SEND_TIMEOUT_MS,
    )) as ChatSendResult | null;
    if (body?.ok === true && typeof body.session_id === "string" && typeof body.reply === "string") {
      return body;
    }
    if (body?.ok === false && FAILURE_KINDS.includes(body.kind)) return body;
    return lost;
  } catch {
    return lost;
  }
}

export async function fetchChatHistory(sessionId: string): Promise<ChatHistoryResult> {
  try {
    const body = (await post(
      "/api/chat/history",
      { session_id: sessionId },
      HISTORY_TIMEOUT_MS,
    )) as ChatHistoryResult | null;
    if (body?.ok === true && Array.isArray(body.messages)) return body;
    if (body?.ok === false) return body;
  } catch {
    // Fall through: read-only, so the guest can simply try again.
  }
  return { ok: false, kind: "unavailable" };
}
