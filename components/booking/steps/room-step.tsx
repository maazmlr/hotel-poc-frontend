import Link from "next/link";

import {
  AvailabilityEmpty,
  AvailabilityError,
} from "@/components/booking/availability-empty";
import { buttonVariants } from "@/components/ui/button";
import { bookHref, type BookingState } from "@/lib/booking/params";
import { formatPkr, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AvailabilityResult } from "@/types/booking";

export interface RoomTypeName {
  id: number;
  name: string;
  bed?: string;
  capacity?: string;
}

/** Lists only the room types Django reports as bookable for the stay. */
export function RoomStep({
  state,
  availability,
  roomTypes,
}: {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
  availability: AvailabilityResult | null;
  roomTypes: RoomTypeName[];
}) {
  if (!availability || availability.status !== "ok") {
    return <AvailabilityError state={state} step="room" result={availability} />;
  }
  const { results, currency } = availability.data;
  if (results.length === 0) {
    return <AvailabilityEmpty state={state} />;
  }
  return (
    <ul className="space-y-4">
      {results.map((option) => {
        const info = roomTypes.find((t) => t.id === option.room_type);
        const name = info?.name ?? option.room_type_name;
        const cheapest = option.rate_plans.reduce<string | null>(
          (best, p) => (best === null || Number(p.nightly_rate) < Number(best) ? p.nightly_rate : best),
          null,
        );
        return (
          <li
            key={option.room_type}
            className={cn(
              "flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between",
              state.roomType === option.room_type && "ring-2 ring-primary",
            )}
          >
            <div>
              <h3 className="text-xl">{name}</h3>
              {(info?.bed || info?.capacity) && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {[info.bed, info.capacity && `Sleeps ${info.capacity}`].filter(Boolean).join(" · ")}
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                {plural(option.available_rooms, "room")} available for your dates
              </p>
              {cheapest !== null && (
                <p className="mt-2 text-sm">
                  From {formatPkr(Number(cheapest))} per room per night
                  {currency !== "PKR" ? ` (${currency})` : ""}
                </p>
              )}
            </div>
            <Link
              href={bookHref({ ...state, roomType: option.room_type, ratePlan: null }, "rate")}
              className={cn(buttonVariants(), "h-11 px-6")}
            >
              Choose {name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
