"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { DateRangeField, type DateValue } from "@/components/booking/date-range-field";
import { OccupancyField, type OccupancyValue } from "@/components/booking/occupancy-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  LIMITS,
  bookHref,
  todayIso,
  validateStay,
  type StayParams,
} from "@/lib/booking/params";
import { cn } from "@/lib/utils";

/**
 * Stay form used on the home hero and as booking Step A. Submitting navigates
 * to /book with validated search params; it never calls Django.
 */
export function BookingBar({
  initial,
  roomType = null,
  ratePlan = null,
  variant = "card",
  submitLabel = "Check availability",
}: {
  initial?: StayParams | null;
  roomType?: number | null;
  ratePlan?: string | null;
  variant?: "card" | "hero";
  submitLabel?: string;
}) {
  const router = useRouter();
  const uid = useId();
  const [dates, setDates] = useState<DateValue>({
    checkIn: initial?.checkIn ?? "",
    checkOut: initial?.checkOut ?? "",
  });
  const [occupancy, setOccupancy] = useState<OccupancyValue>({
    adults: initial?.adults ?? 2,
    children: initial?.children ?? 0,
    rooms: initial?.rooms ?? 1,
  });
  const [error, setError] = useState<string | null>(null);
  const errorId = `${uid}-error`;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dates.checkIn || !dates.checkOut) {
      setError("Please select your check-in and check-out dates.");
      return;
    }
    const result = validateStay({ ...dates, ...occupancy }, todayIso());
    if (!result.ok) {
      setError(
        result.message === "Check-in is in the past"
          ? "Check-in cannot be in the past."
          : result.message === "Stay is too long"
            ? `Stays are limited to ${LIMITS.maxNights} nights. Please shorten your dates.`
            : "Please check your dates and guests.",
      );
      return;
    }
    setError(null);
    router.push(bookHref({ stay: result.stay, roomType, ratePlan }, "room"));
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Search your stay"
      className={cn(
        "rounded-2xl border bg-card p-4 text-card-foreground sm:p-5",
        variant === "hero" && "w-full max-w-5xl border-transparent shadow-[0_18px_50px_-12px_rgb(0_0_0/0.45)]",
      )}
    >
      <div className="grid gap-4 md:grid-cols-[1.4fr_1.2fr_auto] md:items-end">
        <div className="space-y-2">
          <Label id={`${uid}-dates-label`} htmlFor={`${uid}-dates`}>Dates</Label>
          <DateRangeField
            id={`${uid}-dates`}
            labelId={`${uid}-dates-label`}
            value={dates}
            onChange={(value) => {
              setDates(value);
              setError(null);
            }}
            invalid={Boolean(error)}
            describedBy={error ? errorId : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label id={`${uid}-guests-label`} htmlFor={`${uid}-guests`}>Guests and rooms</Label>
          <OccupancyField
            id={`${uid}-guests`}
            labelId={`${uid}-guests-label`}
            value={occupancy}
            onChange={setOccupancy}
          />
        </div>
        <Button type="submit" className="h-12 w-full px-7 text-base md:w-auto">
          {submitLabel}
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
