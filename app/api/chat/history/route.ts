import { NextResponse } from "next/server";

import { chatHistorySchema, getChatHistory } from "@/lib/api/chat";
import { rateLimit, readJson } from "@/lib/server/rate-limit";
import type { ChatHistoryResult } from "@/types/chat";

const NO_STORE = { "Cache-Control": "no-store" };

/** POST, not GET, so the session id never appears in a URL or request log. */
export async function POST(request: Request) {
  const limited = rateLimit(request, "chat-history", 20);
  if (limited) {
    limited.headers.set("Cache-Control", "no-store");
    return limited;
  }

  const json = await readJson(request);
  const parsed = chatHistorySchema.safeParse(json);
  if (!parsed.success) {
    const result: ChatHistoryResult = { ok: false, kind: "invalid" };
    return NextResponse.json(result, { status: json === undefined ? 413 : 400, headers: NO_STORE });
  }
  const result = await getChatHistory(parsed.data.session_id);
  const status = result.ok ? 200 : result.kind === "not_found" ? 404 : 503;
  return NextResponse.json(result, { status, headers: NO_STORE });
}
