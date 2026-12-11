import Link from "next/link";

import {
  AvailabilityEmpty,
  AvailabilityError,
} from "@/components/booking/availability-empty";
import { buttonVariants } from "@/components/ui/button";
import { bookHref, type BookingState } from "@/lib/booking/params";
import { findSelection } from "@/lib/booking/selection";
import { formatPkr } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AvailabilityResult } from "@/types/booking";

const BOARD: Record<string, string> = {
  room_only: "Room only",
  bed_and_breakfast: "Bed and breakfast",
  half_board: "Half board",
  full_board: "Full board",
};

/** Rate plans come straight from Django's availability result. */
export function RateStep({
  state,
  availability,
}: {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
  availability: AvailabilityResult | null;
}) {
  if (!availability || availability.status !== "ok") {
    return <AvailabilityError state={state} step="rate" result={availability} />;
  }
  const { room } = findSelection(availability, state.roomType, state.ratePlan);
  if (!room || room.rate_plans.length === 0) {
    return <AvailabilityEmpty state={state} />;
  }
  return (
    <ul className="space-y-4">
      {room.rate_plans.map((plan) => (
        <li
          key={plan.id}
          className={cn(
            "flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between",
            state.ratePlan === String(plan.id) && "ring-2 ring-primary",
          )}
        >
          <div>
            <h3 className="text-xl">{plan.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {BOARD[plan.board_basis] ?? plan.board_basis}
              {plan.cancellation_terms ? ` · ${plan.cancellation_terms}` : ""}
            </p>
            <p className="mt-2 text-sm">
              {formatPkr(Number(plan.nightly_rate))} per room per night
              {" · "}
              <span className="font-semibold">{formatPkr(Number(plan.total_price))} total</span>
              {availability.data.nights > 0 &&
                ` for ${availability.data.nights} ${availability.data.nights === 1 ? "night" : "nights"}`}
            </p>
          </div>
          <Link
            href={bookHref({ ...state, ratePlan: String(plan.id) }, "guest")}
            className={cn(buttonVariants(), "h-11 px-6")}
          >
            Select {plan.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
