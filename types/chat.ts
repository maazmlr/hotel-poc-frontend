/**
 * Chat shapes (req-api.md API-011). The send and history results are what our
 * own /api/chat route handlers return to the browser.
 */
import type { ConfirmedBooking } from "@/types/booking";

export type ChatSendResult =
  | { ok: true; session_id: string; reply: string; booking: ConfirmedBooking | null }
  /** Django rejected the request; nothing was processed. */
  | { ok: false; kind: "invalid" }
  | { ok: false; kind: "rate_limited" }
  /** No possible side effect. */
  | { ok: false; kind: "unavailable" }
  | { ok: false; kind: "assistant_error"; message: string; maybeProcessed: boolean }
  /** A booking or cancellation may or may not have happened. Never resend. */
  | { ok: false; kind: "unknown_outcome" };

export type ChatSendFailure = Exclude<ChatSendResult, { ok: true }>;

export interface ChatHistoryMessage {
  role: "user" | "model";
  text: string;
  created_at: string;
}

export type ChatHistoryResult =
  | { ok: true; session_id: string; messages: ChatHistoryMessage[] }
  | { ok: false; kind: "invalid" | "not_found" | "rate_limited" | "unavailable" };

/** A transcript entry held in memory only; never persisted. */
export interface ChatMessage {
  id: number;
  /** "notice" is a frontend-only line, such as a restarted conversation. */
  role: "user" | "model" | "notice";
  text: string;
  status: "sent" | "sending" | "failed";
  booking?: ConfirmedBooking | null;
  /** Loaded from history, so it is not announced to screen readers. */
  restored?: boolean;
}
