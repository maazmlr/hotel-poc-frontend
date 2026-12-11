/**
 * Availability and booking shapes (req-api.md API-004 to API-007), verified
 * against the live Django backend. Amounts are decimal strings calculated by
 * Django; the frontend only formats them.
 */

export interface RatePlanOption {
  id: number;
  name: string;
  board_basis: string;
  cancellation_type: "flexible" | "non_refundable" | (string & {});
  cancellation_terms: string;
  nightly_rate: string;
  total_price: string;
  currency: string;
}

export interface AvailableRoomType {
  /** Room type id (matches /api/room-types/). */
  room_type: number;
  room_type_name: string;
  available_rooms: number;
  rate_plans: RatePlanOption[];
}

export interface AvailabilityResponse {
  check_in: string;
  check_out: string;
  nights: number;
  currency: string;
  results: AvailableRoomType[];
}

/** Outcome of the server-side availability search. */
export type AvailabilityResult =
  | { status: "ok"; data: AvailabilityResponse }
  /** Django rejected the search (400). */
  | { status: "invalid"; messages: string[] }
  | { status: "rate_limited" }
  /** Django unreachable, timed out or answered 5xx. */
  | { status: "error" };

export interface ConfirmedBooking {
  booking_reference: string;
  status: string;
  guest: { full_name: string; email: string; phone: string };
  room_type: number;
  room_type_name: string;
  rate_plan: number;
  rate_plan_name: string;
  check_in: string;
  check_out: string;
  adults: number;
  children: number;
  rooms_count: number;
  nightly_rate: string;
  total_nights: number;
  total_price: string;
  currency: string;
  cancellation_type: string;
  cancellation_terms: string;
  special_requests: string;
}

/** Minimal record kept in sessionStorage after a booking: enough to look it up, no other PII. */
export interface ConfirmedRef {
  booking_reference: string;
  email: string;
}

export interface GuestDetails {
  full_name: string;
  email: string;
  phone: string;
  special_requests: string;
}

/**
 * Result of our own /api/bookings route handlers, as seen by the browser.
 * `fieldErrors` keys are form field names (full_name, email, phone,
 * special_requests) or "stay" for date/occupancy/room problems.
 */
export type BookingApiResult =
  | { ok: true; booking: ConfirmedBooking }
  | {
      ok: false;
      kind: "validation";
      fieldErrors: Record<string, string[]>;
      formErrors: string[];
    }
  | { ok: false; kind: "not_available"; message: string }
  | { ok: false; kind: "not_found" }
  | { ok: false; kind: "rate_limited" }
  /** Django unreachable or 5xx. */
  | { ok: false; kind: "unavailable" }
  /** Timeout or dropped connection: the request may or may not have been processed. */
  | { ok: false; kind: "unknown_outcome" };
