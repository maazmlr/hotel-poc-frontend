import "server-only";

import { z } from "zod";

import { DjangoError, djangoGetReply, djangoPost } from "@/lib/api/django";
import type { ChatHistoryResult, ChatSendResult } from "@/types/chat";

/** Django may run several Gemini calls of up to 20 s each (req-api.md API-011). */
const CHAT_TIMEOUT_MS = 90_000;

export const chatSendSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  session_id: z.uuid().optional(),
});

export const chatHistorySchema = z.object({ session_id: z.uuid() });

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const bookingSchema = z.object({
  booking_reference: z.string(),
  status: z.string(),
  guest: z.object({ full_name: z.string(), email: z.string(), phone: z.string() }),
  room_type: z.number(),
  room_type_name: z.string(),
  rate_plan: z.number(),
  rate_plan_name: z.string(),
  check_in: isoDate,
  check_out: isoDate,
  adults: z.number(),
  children: z.number(),
  rooms_count: z.number(),
  nightly_rate: z.string(),
  total_nights: z.number(),
  total_price: z.string(),
  currency: z.string(),
  cancellation_type: z.string(),
  cancellation_terms: z.string(),
  special_requests: z.string(),
});

const replySchema = z.object({
  session_id: z.uuid(),
  reply: z.string(),
  booking: z.unknown(),
});

const historyReplySchema = z.object({
  session_id: z.uuid(),
  messages: z.array(
    z.object({ role: z.enum(["user", "model"]), text: z.string(), created_at: z.string() }),
  ),
});

/** API-011 send. Never retried: a turn can create or cancel a booking. */
export async function sendChat(
  input: z.infer<typeof chatSendSchema>,
  ip?: string,
): Promise<ChatSendResult> {
  // Only a follow-up turn can confirm a pending booking or cancellation.
  const hasSession = input.session_id !== undefined;
  const lost: ChatSendResult = { ok: false, kind: hasSession ? "unknown_outcome" : "unavailable" };
  const payload = hasSession
    ? { message: input.message, session_id: input.session_id }
    : { message: input.message };

  try {
    const { status, body } = await djangoPost("/api/chat/", payload, ip, CHAT_TIMEOUT_MS);
    if (status === 200) {
      const parsed = replySchema.safeParse(body);
      if (!parsed.success) return lost;
      const booking = bookingSchema.safeParse(parsed.data.booking);
      return {
        ok: true,
        session_id: parsed.data.session_id,
        reply: parsed.data.reply,
        booking: booking.success ? booking.data : null,
      };
    }
    if (status === 429) return { ok: false, kind: "rate_limited" };
    if (status >= 400 && status < 500) return { ok: false, kind: "invalid" };
    if (status === 502 || status === 503) {
      const detail = (body as { detail?: unknown } | null)?.detail;
      if (typeof detail === "string") {
        return { ok: false, kind: "assistant_error", message: detail, maybeProcessed: hasSession };
      }
    }
    return lost;
  } catch (error) {
    if (error instanceof DjangoError) {
      // Not configured: nothing was sent.
      return /not configured/.test(error.message) ? { ok: false, kind: "unavailable" } : lost;
    }
    throw error;
  }
}

/** API-011 history. Safe to retry (read-only). */
export async function getChatHistory(sessionId: string): Promise<ChatHistoryResult> {
  try {
    const { status, body } = await djangoGetReply(`/api/chat/${encodeURIComponent(sessionId)}/`);
    if (status === 200) {
      const parsed = historyReplySchema.safeParse(body);
      if (parsed.success) return { ok: true, ...parsed.data };
    }
    if (status === 404) return { ok: false, kind: "not_found" };
    return { ok: false, kind: "unavailable" };
  } catch (error) {
    if (error instanceof DjangoError) return { ok: false, kind: "unavailable" };
    throw error;
  }
}
