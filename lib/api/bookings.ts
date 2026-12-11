import "server-only";

import { z } from "zod";

import { flattenErrors } from "@/lib/api/availability";
import { DjangoError, djangoPost } from "@/lib/api/django";
import type { BookingApiResult, ConfirmedBooking } from "@/types/booking";

/** Whitelisted, validated create request. Prices are never accepted. */
export const createBookingSchema = z.object({
  guest: z.object({
    full_name: z.string().trim().min(1).max(150),
    email: z.string().trim().max(254).pipe(z.email()),
    phone: z.string().trim().max(30).optional().default(""),
  }),
  roomType: z.number().int().positive(),
  ratePlan: z.number().int().positive(),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  adults: z.number().int().min(1).max(8),
  children: z.number().int().min(0).max(6),
  rooms: z.number().int().min(1).max(5),
  specialRequests: z.string().trim().max(1000).optional().default(""),
});

export const lookupSchema = z.object({
  booking_reference: z.string().trim().min(1).max(64),
  email: z.string().trim().max(254).pipe(z.email()),
});

const STAY_FIELDS = ["check_in", "check_out", "adults", "children", "rooms_count", "room_type", "rate_plan"];

function isBooking(body: unknown): body is ConfirmedBooking {
  return (
    !!body &&
    typeof body === "object" &&
    typeof (body as ConfirmedBooking).booking_reference === "string"
  );
}

/** Map Django 400 `{field: [..], guest: {field: [..]}}` onto form field names. */
function mapValidation(body: unknown): BookingApiResult {
  const fieldErrors: Record<string, string[]> = {};
  const formErrors: string[] = [];
  const add = (key: string, msgs: string[]) => {
    if (msgs.length) (fieldErrors[key] ??= []).push(...msgs);
  };
  if (body && typeof body === "object") {
    for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
      if (key === "guest" && value && typeof value === "object" && !Array.isArray(value)) {
        for (const [gk, gv] of Object.entries(value as Record<string, unknown>)) {
          add(gk, flattenErrors({ [gk]: gv }));
        }
      } else if (key === "special_requests") {
        add("special_requests", flattenErrors({ [key]: value }));
      } else if (STAY_FIELDS.includes(key)) {
        add("stay", flattenErrors({ [key]: value }));
      } else {
        formErrors.push(...flattenErrors({ [key]: value }));
      }
    }
  }
  return { ok: false, kind: "validation", fieldErrors, formErrors };
}

/** API-006. Never retried: there is no idempotency key. */
export async function createBooking(
  input: z.infer<typeof createBookingSchema>,
  ip?: string,
): Promise<BookingApiResult> {
  const guest: Record<string, string> = {
    full_name: input.guest.full_name,
    email: input.guest.email,
  };
  if (input.guest.phone) guest.phone = input.guest.phone;
  const payload: Record<string, unknown> = {
    guest,
    room_type: input.roomType,
    rate_plan: input.ratePlan,
    check_in: input.checkIn,
    check_out: input.checkOut,
    adults: input.adults,
    children: input.children,
    rooms_count: input.rooms,
  };
  if (input.specialRequests) payload.special_requests = input.specialRequests;

  try {
    const { status, body } = await djangoPost("/api/bookings/", payload, ip);
    if (status === 201 && isBooking(body)) return { ok: true, booking: body };
    if (status === 400) return mapValidation(body);
    if (status === 409 && (body as { code?: unknown } | null)?.code === "not_available") {
      const detail = (body as { detail?: unknown } | null)?.detail;
      return {
        ok: false,
        kind: "not_available",
        message: typeof detail === "string" ? detail : "These rooms are no longer available.",
      };
    }
    if (status === 429) return { ok: false, kind: "rate_limited" };
    // 5xx (including 502/504) and unreadable 2xx: the booking may have been
    // created, so the outcome is unknown. Only 4xx and 429 mean "not made".
    if (status >= 500 || (status >= 200 && status < 300)) {
      return { ok: false, kind: "unknown_outcome" };
    }
    return { ok: false, kind: "unavailable" };
  } catch (error) {
    if (error instanceof DjangoError) {
      // Not configured: nothing was sent. Otherwise the booking may exist.
      return { ok: false, kind: error.status === 0 && /not configured/.test(error.message) ? "unavailable" : "unknown_outcome" };
    }
    throw error;
  }
}

/** API-007. Safe to retry (read-only). */
export async function lookupBooking(
  input: z.infer<typeof lookupSchema>,
  ip?: string,
): Promise<BookingApiResult> {
  try {
    const { status, body } = await djangoPost("/api/bookings/lookup/", {
      booking_reference: input.booking_reference,
      email: input.email,
    }, ip);
    if (status === 200 && isBooking(body)) return { ok: true, booking: body };
    if (status === 404) return { ok: false, kind: "not_found" };
    if (status === 400) return mapValidation(body);
    if (status === 429) return { ok: false, kind: "rate_limited" };
    return { ok: false, kind: "unavailable" };
  } catch (error) {
    if (error instanceof DjangoError) return { ok: false, kind: "unavailable" };
    throw error;
  }
}
