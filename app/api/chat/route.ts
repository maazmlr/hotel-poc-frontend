import { NextResponse } from "next/server";

import { chatSendSchema, sendChat } from "@/lib/api/chat";
import { clientIp, rateLimit, readJson } from "@/lib/server/rate-limit";
import type { ChatSendFailure, ChatSendResult } from "@/types/chat";

/** Must exceed the 90 s Django timeout. The hosting proxy must allow it too. */
export const maxDuration = 100;

const STATUS: Record<ChatSendFailure["kind"], number> = {
  invalid: 400,
  rate_limited: 429,
  unavailable: 503,
  assistant_error: 503,
  unknown_outcome: 504,
};

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  // Best-effort per-visitor limit (Django's own limit is shared site-wide).
  const limited = rateLimit(request, "chat", 8);
  if (limited) {
    limited.headers.set("Cache-Control", "no-store");
    return limited;
  }

  const json = await readJson(request);
  const parsed = chatSendSchema.safeParse(json);
  if (!parsed.success) {
    const result: ChatSendResult = { ok: false, kind: "invalid" };
    return NextResponse.json(result, { status: json === undefined ? 413 : 400, headers: NO_STORE });
  }
  // The browser's abort signal is deliberately not forwarded to Django.
  const result = await sendChat(parsed.data, clientIp(request));
  return NextResponse.json(result, {
    status: result.ok ? 200 : STATUS[result.kind],
    headers: NO_STORE,
  });
}
