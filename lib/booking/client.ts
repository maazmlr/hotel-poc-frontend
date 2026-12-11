import type { BookingApiResult } from "@/types/booking";

/** Browser-side calls to our own route handlers (never to Django). */
async function post(
  url: string,
  body: unknown,
  failure: "unavailable" | "unknown_outcome",
): Promise<BookingApiResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await res.json()) as BookingApiResult;
  } catch {
    return { ok: false, kind: failure };
  }
}

export interface CreateBookingInput {
  guest: { full_name: string; email: string; phone: string };
  roomType: number;
  ratePlan: number;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
  specialRequests: string;
}

/** A dropped connection may still have created the booking, hence unknown_outcome. */
export function createBooking(input: CreateBookingInput) {
  return post("/api/bookings", input, "unknown_outcome");
}

export function lookupBooking(booking_reference: string, email: string) {
  return post("/api/bookings/lookup", { booking_reference, email }, "unavailable");
}
