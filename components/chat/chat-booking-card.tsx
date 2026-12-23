"use client";

import { CheckCircle2Icon, CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STATUS_LABEL } from "@/lib/booking/status";
import { formatDate, formatPkr, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ConfirmedBooking } from "@/types/booking";

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  if (typeof navigator === "undefined" || !navigator.clipboard) return null;
  return (
    <Button
      variant="ghost"
      className="size-10 shrink-0"
      aria-label={copied ? "Booking reference copied" : "Copy booking reference"}
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
    >
      {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
    </Button>
  );
}

/**
 * Compact booking from a chat reply. A "confirmed" booking may be a lookup and
 * a "cancelled" one an old cancellation, so no copy claims it just happened.
 */
export function ChatBookingCard({ booking }: { booking: ConfirmedBooking }) {
  const confirmed = booking.status === "confirmed";
  const cancelled = booking.status === "cancelled";
  const rows: [string, React.ReactNode][] = [
    ["Room", booking.room_type_name],
    [
      "Dates",
      `${formatDate(booking.check_in)} to ${formatDate(booking.check_out)} (${plural(booking.total_nights, "night")})`,
    ],
    [
      "Guests",
      `${plural(booking.adults, "adult")}, ${plural(booking.children, "child", "children")}, ${plural(booking.rooms_count, "room")}`,
    ],
    ["Rate", `${booking.rate_plan_name}. ${booking.cancellation_terms}`],
  ];
  return (
    <section aria-label="Booking" className="rounded-xl border bg-card p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className={cn("flex items-center gap-2 text-base", confirmed && "text-success")}>
          {confirmed && <CheckCircle2Icon className="size-5" aria-hidden />}
          {confirmed ? "Booking confirmed" : cancelled ? "Booking cancelled" : "Booking details"}
        </h3>
        <Badge variant={cancelled ? "secondary" : "outline"}>
          {STATUS_LABEL[booking.status] ?? booking.status}
        </Badge>
      </div>
      <dl className="mt-3 divide-y border-t">
        <div className="py-2">
          <dt className="text-muted-foreground">Booking reference</dt>
          <dd className="flex items-center justify-between gap-2">
            <span className="font-semibold wrap-anywhere">{booking.booking_reference}</span>
            <CopyButton value={booking.booking_reference} />
          </dd>
        </div>
        {rows.map(([label, value]) => (
          <div key={label} className="py-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="pt-2">
          <dt className="text-muted-foreground">{cancelled ? "Original total" : "Total"}</dt>
          <dd className="text-lg font-bold">
            {formatPkr(Number(booking.total_price))}
            {booking.currency !== "PKR" && ` (${booking.currency})`}
          </dd>
        </div>
      </dl>
      {confirmed && (
        <p className="mt-3 text-muted-foreground">
          Save your reference: you need it with your booking email to find this booking. Payment is
          at the hotel.
        </p>
      )}
    </section>
  );
}
