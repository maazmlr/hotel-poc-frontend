import "server-only";

import { DjangoError, djangoGetReply } from "@/lib/api/django";
import type { StayParams } from "@/lib/booking/params";
import type { AvailabilityResponse, AvailabilityResult } from "@/types/booking";

/** Flatten a DRF error body ({field: [msgs]} or {detail}) into messages. */
export function flattenErrors(body: unknown): string[] {
  if (!body || typeof body !== "object") return [];
  const out: string[] = [];
  for (const value of Object.values(body as Record<string, unknown>)) {
    if (typeof value === "string") out.push(value);
    else if (Array.isArray(value)) out.push(...value.filter((v) => typeof v === "string"));
    else if (value && typeof value === "object") out.push(...flattenErrors(value));
  }
  return out;
}

/**
 * API-004 (rate plans of API-005 are nested in each result). Django decides
 * availability and prices; nothing is computed here.
 */
export async function searchAvailability(stay: StayParams): Promise<AvailabilityResult> {
  const query = new URLSearchParams({
    check_in: stay.checkIn,
    check_out: stay.checkOut,
    adults: String(stay.adults),
    children: String(stay.children),
    rooms: String(stay.rooms),
  });
  try {
    const { status, body } = await djangoGetReply(`/api/availability/?${query}`);
    if (status === 200 && body && Array.isArray((body as AvailabilityResponse).results)) {
      return { status: "ok", data: body as AvailabilityResponse };
    }
    if (status === 400) return { status: "invalid", messages: flattenErrors(body) };
    if (status === 429) return { status: "rate_limited" };
    return { status: "error" };
  } catch (error) {
    if (error instanceof DjangoError) return { status: "error" };
    throw error;
  }
}
