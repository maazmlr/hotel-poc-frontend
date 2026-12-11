"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatShortDate, fromIso, toIso } from "@/lib/format";
import { nightsBetween, todayIso } from "@/lib/booking/params";
import { plural } from "@/lib/format";

export interface DateValue {
  checkIn: string;
  checkOut: string;
}

/** Rendered only while the popover is open, so "today" is read at runtime. */
function RangeCalendar({
  value,
  onChange,
  onComplete,
}: {
  value: DateValue;
  onChange: (value: DateValue) => void;
  onComplete: () => void;
}) {
  const today = fromIso(todayIso());
  const selected: DateRange | undefined = value.checkIn
    ? {
        from: fromIso(value.checkIn),
        to: value.checkOut ? fromIso(value.checkOut) : undefined,
      }
    : undefined;

  return (
    <Calendar
      mode="range"
      numberOfMonths={2}
      defaultMonth={selected?.from ?? today}
      selected={selected}
      disabled={{ before: today }}
      onSelect={(range, triggerDate) => {
        // Selecting the same day twice would give a zero-night stay.
        if (!range?.from) {
          onChange({ checkIn: "", checkOut: "" });
          return;
        }
        if (value.checkIn && value.checkOut) {
          // Existing complete range: start a new one from the clicked day.
          onChange({ checkIn: toIso(triggerDate), checkOut: "" });
          return;
        }
        if (range.to && toIso(range.to) !== toIso(range.from)) {
          onChange({ checkIn: toIso(range.from), checkOut: toIso(range.to) });
          onComplete();
          return;
        }
        onChange({ checkIn: toIso(range.from), checkOut: "" });
      }}
    />
  );
}

export function DateRangeField({
  id,
  labelId,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  /** Id of the visible label; combined so the value is announced too. */
  labelId: string;
  value: DateValue;
  onChange: (value: DateValue) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const label =
    value.checkIn && value.checkOut
      ? `${formatShortDate(value.checkIn)} to ${formatShortDate(value.checkOut)} (${plural(
          nightsBetween(value.checkIn, value.checkOut),
          "night",
        )})`
      : value.checkIn
        ? `${formatShortDate(value.checkIn)}, choose check-out`
        : "Select check-in and check-out";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            aria-labelledby={`${labelId} ${id}`}
            type="button"
            variant="outline"
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="h-12 w-full justify-start gap-2 rounded-xl px-3.5 text-left text-base font-normal"
          />
        }
      >
        <CalendarIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className={value.checkIn ? "" : "text-muted-foreground"}>{label}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <RangeCalendar
          value={value}
          onChange={onChange}
          onComplete={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  );
}
