import { NextResponse } from "next/server";

import { createBooking, createBookingSchema } from "@/lib/api/bookings";
import { clientIp, rateLimit, readJson } from "@/lib/server/rate-limit";
import type { BookingApiResult } from "@/types/booking";

const STATUS: Record<string, number> = {
  validation: 400,
  not_available: 409,
  not_found: 404,
  rate_limited: 429,
  unavailable: 503,
  unknown_outcome: 504,
};

export async function POST(request: Request) {
  // Best-effort per-visitor limit (Django's own limit is shared site-wide).
  const limited = rateLimit(request, "create", 5);
  if (limited) return limited;

  const json = await readJson(request);
  const parsed = createBookingSchema.safeParse(json);
  if (!parsed.success) {
    const result: BookingApiResult = {
      ok: false,
      kind: "validation",
      fieldErrors: {},
      formErrors: ["Some booking details are missing or invalid. Please review them and try again."],
    };
    return NextResponse.json(result, { status: json === undefined ? 413 : 400 });
  }
  const result = await createBooking(parsed.data, clientIp(request));
  return NextResponse.json(result, { status: result.ok ? 201 : STATUS[result.kind] });
}
