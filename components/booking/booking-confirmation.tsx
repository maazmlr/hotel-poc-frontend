"use client";

import { AlertCircleIcon, CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ContactLines } from "@/components/booking/availability-empty";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { lookupBooking } from "@/lib/booking/client";
import { hydrateBookingStore, useBookingStore } from "@/lib/booking/store";
import { formatDate, formatPkr, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BookingApiResult, ConfirmedBooking } from "@/types/booking";

const STATUS_LABEL: Record<string, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  cancelled: "Cancelled",
  checked_in: "Checked in",
  checked_out: "Checked out",
  expired: "Expired",
};

function Details({ booking }: { booking: ConfirmedBooking }) {
  const rows: [string, React.ReactNode][] = [
    ["Guest", booking.guest.full_name],
    ["Dates", `${formatDate(booking.check_in)} to ${formatDate(booking.check_out)} (${plural(booking.total_nights, "night")})`],
    [
      "Guests",
      `${plural(booking.adults, "adult")}, ${plural(booking.children, "child", "children")}, ${plural(booking.rooms_count, "room")}`,
    ],
    ["Room", booking.room_type_name],
    ["Rate", `${booking.rate_plan_name}. ${booking.cancellation_terms}`],
    ["Per night", formatPkr(Number(booking.nightly_rate))],
  ];
  if (booking.special_requests) rows.push(["Special requests", booking.special_requests]);
  return (
    <dl className="rounded-xl border bg-card p-6 shadow-sm">
      <dt className="text-sm font-medium text-muted-foreground">Booking reference</dt>
      <dd className="mt-1 break-all text-xl font-semibold">{booking.booking_reference}</dd>
      <dd className="mt-1 text-sm text-muted-foreground">
        Status: {STATUS_LABEL[booking.status] ?? booking.status}
      </dd>
      <div className="mt-4 divide-y border-t">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-3 text-sm sm:grid-cols-[140px_1fr]">
            <dt className="font-medium text-muted-foreground">{label}</dt>
            <dd className="whitespace-pre-line">{value}</dd>
          </div>
        ))}
        <div className="grid gap-1 py-3 sm:grid-cols-[140px_1fr]">
          <dt className="text-sm font-medium text-muted-foreground">Total</dt>
          <dd className="text-lg font-semibold">
            {formatPkr(Number(booking.total_price))}
            {booking.currency !== "PKR" && ` (${booking.currency})`}
          </dd>
        </div>
      </div>
    </dl>
  );
}

function LookupForm({
  reference,
  initialEmail,
  onResult,
  loading,
  error,
  contactHelp,
}: {
  reference: string | null;
  initialEmail: string;
  onResult: (reference: string, email: string) => void;
  loading: boolean;
  error: string | null;
  contactHelp: boolean;
}) {
  const [ref, setRef] = useState(reference ?? "");
  const [email, setEmail] = useState(initialEmail);
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ref.trim() && email.trim()) onResult(ref.trim(), email.trim());
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="lookup-ref">Booking reference</Label>
        <Input id="lookup-ref" className="h-11" value={ref} onChange={(e) => setRef(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lookup-email">Email used for the booking</Label>
        <Input
          id="lookup-email"
          type="email"
          autoComplete="email"
          className="h-11"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "lookup-error" : undefined}
        />
        {error && (
          <p id="lookup-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {error && contactHelp && <ContactLines />}
      </div>
      <Button type="submit" disabled={loading || !ref.trim() || !email.trim()} className="h-11 px-6 text-base">
        {loading ? "Looking up..." : "Find booking"}
      </Button>
    </form>
  );
}

interface LookupError {
  message: string;
  /** Django unreachable: show the reservations contact lines. */
  contact: boolean;
}

function toError(result: Exclude<BookingApiResult, { ok: true }>): LookupError {
  switch (result.kind) {
    case "not_found":
      return {
        message: "We could not find a booking with that reference and email. Please check both and try again.",
        contact: false,
      };
    case "rate_limited":
      return { message: "Too many requests right now. Please wait a minute and try again.", contact: false };
    case "validation":
      return { message: result.formErrors[0] ?? "Please check the reference and email.", contact: false };
    default:
      return {
        message: "We could not reach the booking service. Please try again shortly or contact our reservations team.",
        contact: true,
      };
  }
}

function Loading() {
  return (
    <div role="status" aria-busy="true" className="max-w-2xl">
      <span className="sr-only">Loading your booking</span>
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

/**
 * Fetches the booking from Django (API-007) by reference + email, so a refresh
 * or direct visit does not depend on client state. The email is only taken
 * from the tab's sessionStorage when the stored reference equals ?ref=;
 * otherwise the guest types both into the form.
 */
export function BookingConfirmation({ reference }: { reference: string | null }) {
  const hydrated = useBookingStore((s) => s.hydrated);
  const lastConfirmed = useBookingStore((s) => s.lastConfirmed);
  const setRedirecting = useBookingStore((s) => s.setRedirecting);

  const [booking, setBooking] = useState<ConfirmedBooking | null>(null);
  const [error, setError] = useState<LookupError | null>(null);
  const [loading, setLoading] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    hydrateBookingStore();
    setRedirecting(false);
  }, [setRedirecting]);

  const knownEmail =
    reference && lastConfirmed?.booking_reference === reference ? lastConfirmed.email : null;

  function apply(result: BookingApiResult) {
    setLoading(false);
    if (result.ok) {
      setBooking(result.booking);
    } else {
      setError(toError(result));
    }
  }

  function run(ref: string, email: string) {
    setLoading(true);
    setError(null);
    void lookupBooking(ref, email).then(apply);
  }

  useEffect(() => {
    if (!hydrated || started.current) return;
    if (reference && knownEmail) {
      started.current = true;
      void lookupBooking(reference, knownEmail).then(apply);
    }
  }, [hydrated, reference, knownEmail]);

  if (!hydrated) return <Loading />;

  if (booking) {
    return (
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center gap-3 text-success">
          <CheckCircle2Icon className="size-6" aria-hidden />
          <p className="text-lg font-medium">
            {booking.status === "confirmed" ? "Your booking is confirmed" : "Booking details"}
          </p>
        </div>
        <Details booking={booking} />
        <p className="text-sm text-muted-foreground">
          Keep your booking reference. No payment has been taken online. Questions?
        </p>
        <ContactLines />
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6")}>
          Back to home
        </Link>
      </div>
    );
  }

  const autoLookup = Boolean(reference && knownEmail);
  if (loading || (autoLookup && !error)) return <Loading />;

  return (
    <div className="max-w-xl space-y-6">
      {error && autoLookup && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>We could not load your booking</AlertTitle>
          <AlertDescription>
            <p>{error.message}</p>
            {error.contact && <ContactLines />}
          </AlertDescription>
        </Alert>
      )}
      <p className="text-muted-foreground">
        Enter your booking reference and the email address you booked with to view your booking.
      </p>
      <LookupForm
        reference={reference}
        initialEmail={knownEmail ?? ""}
        onResult={run}
        loading={loading}
        error={autoLookup ? null : (error?.message ?? null)}
        contactHelp={autoLookup ? false : Boolean(error?.contact)}
      />
    </div>
  );
}
