import { BookingBar } from "@/components/booking/booking-bar";
import type { BookingState } from "@/lib/booking/params";

export function StayStep({
  state,
}: {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Choose your dates and who is travelling. Changing these never clears
        the guest details you have already entered.
      </p>
      <BookingBar
        initial={state.stay}
        roomType={state.roomType}
        ratePlan={state.ratePlan}
        submitLabel="Continue"
      />
    </div>
  );
}
