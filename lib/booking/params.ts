import { z } from "zod";

export const STEPS = ["stay", "room", "rate", "guest", "review"] as const;
export type Step = (typeof STEPS)[number];

export const LIMITS = {
  maxNights: 30,
  maxAdults: 8,
  maxChildren: 6,
  maxRooms: 5,
} as const;

export interface StayParams {
  /** YYYY-MM-DD */
  checkIn: string;
  /** YYYY-MM-DD */
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

export interface BookingState {
  /** null when the stay params are missing or invalid. */
  stay: StayParams | null;
  roomType: number | null;
  ratePlan: string | null;
  step: Step;
  notice: string | null;
}

export type RawParams = Record<string, string | string[] | undefined>;

const HOTEL_TIME_ZONE = "Asia/Karachi";

/** Today's date (YYYY-MM-DD) in the hotel's time zone. Call at runtime only. */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: HOTEL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const [y1, m1, d1] = checkIn.split("-").map(Number);
  const [y2, m2, d2] = checkOut.split("-").map(Number);
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000,
  );
}

const isoDate = z.string().refine(isRealIsoDate, "Invalid date");

function makeStaySchema(today: string) {
  return z
    .object({
      checkIn: isoDate,
      checkOut: isoDate,
      adults: z.coerce.number().int().min(1).max(LIMITS.maxAdults),
      children: z.coerce.number().int().min(0).max(LIMITS.maxChildren),
      rooms: z.coerce.number().int().min(1).max(LIMITS.maxRooms),
    })
    .refine((s) => s.checkIn >= today, "Check-in is in the past")
    .refine((s) => s.checkOut > s.checkIn, "Check-out must be after check-in")
    .refine(
      (s) => nightsBetween(s.checkIn, s.checkOut) <= LIMITS.maxNights,
      "Stay is too long",
    );
}

/** Validate a stay (used by the form and by URL parsing). */
export function validateStay(
  input: unknown,
  today: string,
): { ok: true; stay: StayParams } | { ok: false; message: string } {
  const result = makeStaySchema(today).safeParse(input);
  if (result.success) return { ok: true, stay: result.data };
  return {
    ok: false,
    message: result.error.issues[0]?.message ?? "Invalid stay details",
  };
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const STAY_KEYS = ["checkIn", "checkOut", "adults", "children", "rooms"] as const;

/**
 * Parse /book search params. Invalid or missing data falls back to the
 * earliest valid step (always "stay") with a short notice when the URL
 * contained stay values that could not be used.
 */
export function parseBookingParams(raw: RawParams, today: string): BookingState {
  const get = (key: string) => first(raw[key])?.trim() || undefined;

  const roomTypeRaw = get("roomType");
  const roomType =
    roomTypeRaw && /^\d{1,9}$/.test(roomTypeRaw) && Number(roomTypeRaw) > 0
      ? Number(roomTypeRaw)
      : null;
  const ratePlanRaw = get("ratePlan");
  const ratePlan =
    ratePlanRaw && /^[\w-]{1,50}$/.test(ratePlanRaw) ? ratePlanRaw : null;

  const requested = get("step");
  const requestedStep = STEPS.find((s) => s === requested) ?? "stay";

  const hasStayParams = STAY_KEYS.some((key) => get(key) !== undefined);
  const result = validateStay(
    {
      checkIn: get("checkIn"),
      checkOut: get("checkOut"),
      adults: get("adults") ?? "2",
      children: get("children") ?? "0",
      rooms: get("rooms") ?? "1",
    },
    today,
  );

  if (!result.ok) {
    const needsStay = requestedStep !== "stay";
    return {
      stay: null,
      roomType,
      ratePlan,
      step: "stay",
      notice:
        hasStayParams || needsStay
          ? "We could not use the dates or guests in that link. Please check them below."
          : null,
    };
  }

  return {
    stay: result.stay,
    roomType,
    ratePlan,
    step: requestedStep,
    notice:
      get("notice") === "not_available"
        ? "Sorry, those rooms were just taken. Please choose again from what is available for your dates."
        : null,
  };
}

/** Build a /book URL. Never includes personal details. */
export function bookHref(
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">,
  step: Step,
): string {
  const params = new URLSearchParams();
  if (state.stay) {
    params.set("checkIn", state.stay.checkIn);
    params.set("checkOut", state.stay.checkOut);
    params.set("adults", String(state.stay.adults));
    params.set("children", String(state.stay.children));
    params.set("rooms", String(state.stay.rooms));
  }
  if (state.roomType) params.set("roomType", String(state.roomType));
  if (state.ratePlan) params.set("ratePlan", state.ratePlan);
  params.set("step", step);
  return `/book?${params.toString()}`;
}

export const STEP_LABELS: Record<Step, string> = {
  stay: "Stay",
  room: "Room",
  rate: "Rate",
  guest: "Guest details",
  review: "Review",
};
