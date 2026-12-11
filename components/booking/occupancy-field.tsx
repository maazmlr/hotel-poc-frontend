"use client";

import { MinusIcon, PlusIcon, UsersIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LIMITS } from "@/lib/booking/params";
import { plural } from "@/lib/format";

export interface OccupancyValue {
  adults: number;
  children: number;
  rooms: number;
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          <MinusIcon />
        </Button>
        <span className="w-6 text-center tabular-nums" aria-live="polite">
          {value}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}

export function OccupancyField({
  id,
  labelId,
  value,
  onChange,
}: {
  id: string;
  labelId: string;
  value: OccupancyValue;
  onChange: (value: OccupancyValue) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            id={id}
            aria-labelledby={`${labelId} ${id}`}
            type="button"
            variant="outline"
            className="h-12 w-full justify-start gap-2 rounded-xl px-3.5 text-left text-base font-normal"
          />
        }
      >
        <UsersIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span>
          {plural(value.adults, "adult")}, {plural(value.children, "child", "children")},{" "}
          {plural(value.rooms, "room")}
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-5 p-4">
        <Stepper
          label="Adults"
          value={value.adults}
          min={1}
          max={LIMITS.maxAdults}
          onChange={(adults) => onChange({ ...value, adults })}
        />
        <Stepper
          label="Children"
          hint="Children count towards occupancy"
          value={value.children}
          min={0}
          max={LIMITS.maxChildren}
          onChange={(children) => onChange({ ...value, children })}
        />
        <Stepper
          label="Rooms"
          value={value.rooms}
          min={1}
          max={LIMITS.maxRooms}
          onChange={(rooms) => onChange({ ...value, rooms })}
        />
      </PopoverContent>
    </Popover>
  );
}
