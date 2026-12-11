import { NextResponse } from "next/server";

import { lookupBooking, lookupSchema } from "@/lib/api/bookings";
import { clientIp, rateLimit, readJson } from "@/lib/server/rate-limit";
import type { BookingApiResult } from "@/types/booking";

export async function POST(request: Request) {
  // Best-effort per-visitor limit (Django's own limit is shared site-wide).
  const limited = rateLimit(request, "lookup", 10);
  if (limited) return limited;

  const json = await readJson(request);
  const parsed = lookupSchema.safeParse(json);
  if (!parsed.success) {
    const result: BookingApiResult = {
      ok: false,
      kind: "validation",
      fieldErrors: {},
      formErrors: ["Please enter your booking reference and the email used for the booking."],
    };
    return NextResponse.json(result, { status: json === undefined ? 413 : 400 });
  }
  const result = await lookupBooking(parsed.data, clientIp(request));
  const status = result.ok
    ? 200
    : ({ validation: 400, not_found: 404, rate_limited: 429, unavailable: 503 } as Record<string, number>)[
        result.kind
      ] ?? 500;
  return NextResponse.json(result, { status });
}
