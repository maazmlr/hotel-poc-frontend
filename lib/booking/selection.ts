import type {
  AvailabilityResult,
  AvailableRoomType,
  RatePlanOption,
} from "@/types/booking";

export interface Selection {
  room: AvailableRoomType | null;
  plan: RatePlanOption | null;
}

/** Look up the chosen room type and rate plan in Django's availability result. */
export function findSelection(
  availability: AvailabilityResult | null,
  roomType: number | null,
  ratePlan: string | null,
): Selection {
  if (!availability || availability.status !== "ok" || roomType === null) {
    return { room: null, plan: null };
  }
  const room = availability.data.results.find((r) => r.room_type === roomType) ?? null;
  const plan = room?.rate_plans.find((p) => String(p.id) === ratePlan) ?? null;
  return { room, plan };
}
