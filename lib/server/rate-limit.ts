import "server-only";

import { NextResponse } from "next/server";

import type { BookingApiResult } from "@/types/booking";

/**
 * Per-visitor fixed-window limiter for the booking route handlers.
 *
 * Django throttles by client IP, and every request arrives from this Next.js
 * server, so Django's limit is shared by the whole site. This limiter keeps
 * one noisy visitor from exhausting it. It is in-memory, per process and
 * best-effort: counters reset on restart and are not shared between
 * instances or serverless invocations. It is not a security control.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
const MAX_BUCKETS = 5000;

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Returns a 429 response when the visitor is over the limit, otherwise null. */
export function rateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMs = 60_000,
): NextResponse | null {
  const now = Date.now();
  if (buckets.size > MAX_BUCKETS) {
    for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
    if (buckets.size > MAX_BUCKETS) buckets.clear();
  }
  const key = `${scope}:${clientIp(request)}`;
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  bucket.count += 1;
  if (bucket.count <= limit) return null;
  const result: BookingApiResult = { ok: false, kind: "rate_limited" };
  return NextResponse.json(result, {
    status: 429,
    headers: { "Retry-After": String(Math.ceil((bucket.resetAt - now) / 1000)) },
  });
}

const MAX_BODY_BYTES = 10_240;

/** Read a JSON body, refusing anything over ~10 KB. Returns undefined when too large. */
export async function readJson(request: Request): Promise<unknown | undefined> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
