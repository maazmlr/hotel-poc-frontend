"use client";

import { AlertCircleIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ContactLines } from "@/components/booking/availability-empty";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { policies } from "@/content/site";
import { createBooking } from "@/lib/booking/client";
import { bookHref, nightsBetween, type BookingState, type Step } from "@/lib/booking/params";
import { useBookingStore } from "@/lib/booking/store";
import { formatDate, formatPkr, plural } from "@/lib/format";
import type { BookingApiResult, RatePlanOption } from "@/types/booking";

function Section({
  title,
  href,
  changeLabel,
  children,
}: {
  title: string;
  href: string;
  changeLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl">{title}</h3>
        <Link href={href} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Change<span className="sr-only"> {changeLabel}</span>
        </Link>
      </div>
      <div className="mt-3 space-y-1 text-sm leading-6">{children}</div>
    </section>
  );
}

type Failure = Exclude<BookingApiResult, { ok: true }>;

const FIELD_LABELS: Record<string, string> = {
  full_name: "Full name",
  email: "Email",
  phone: "Phone",
  special_requests: "Special requests",
  stay: "Stay details",
};

export function ReviewStep({
  state,
  roomTypeName,
  plan,
  currency,
  nights,
}: {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
  roomTypeName: string | null;
  plan: RatePlanOption | null;
  currency: string;
  nights: number;
}) {
  const router = useRouter();
  const guest = useBookingStore((s) => s.guest);
  const clearAll = useBookingStore((s) => s.clearAll);
  const clearGuest = useBookingStore((s) => s.clearGuest);
  const setConfirmed = useBookingStore((s) => s.setConfirmed);
  const setRedirecting = useBookingStore((s) => s.setRedirecting);
  const unknownLock = useBookingStore((s) => s.unknownLock);
  const setUnknownLock = useBookingStore((s) => s.setUnknownLock);
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const inFlight = useRef(false);
  const alertRef = useRef<HTMLDivElement>(null);
  const { stay } = state;
  const link = (step: Step) => bookHref(state, step);
  const checkTimes = policies.find((p) => p.title === "Check-in and check-out");

  // Identifies this exact attempt, so the lock survives reloads but not a different booking.
  const attemptKey =
    stay && plan && state.roomType !== null
      ? [
          state.roomType,
          plan.id,
          stay.checkIn,
          stay.checkOut,
          stay.adults,
          stay.children,
          stay.rooms,
          guest.email.trim().toLowerCase(),
        ].join("|")
      : null;
  const lockedByUnknown = attemptKey !== null && unknownLock === attemptKey;
  // After an unknown outcome the booking may exist: keep Confirm locked so it is never sent twice.
  const locked = submitting || lockedByUnknown;
  const shownFailure: Failure | null =
    failure ?? (lockedByUnknown ? { ok: false, kind: "unknown_outcome" } : null);

  useEffect(() => {
    if (failure) alertRef.current?.focus();
  }, [failure]);

  async function confirm() {
    if (!stay || !plan || state.roomType === null || locked || inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setFailure(null);
    const result = await createBooking({
      guest: { full_name: guest.full_name, email: guest.email, phone: guest.phone },
      roomType: state.roomType,
      ratePlan: plan.id,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      adults: stay.adults,
      children: stay.children,
      rooms: stay.rooms,
      specialRequests: guest.special_requests,
    });
    if (result.ok) {
      // Keep only what a lookup needs, drop the form details, then leave.
      setRedirecting(true);
      setConfirmed({ booking_reference: result.booking.booking_reference, email: result.booking.guest.email });
      clearGuest();
      router.push(
        `/book/confirmation?ref=${encodeURIComponent(result.booking.booking_reference)}`,
      );
      return; // stay locked while navigating
    }
    if (result.kind === "not_available") {
      router.push(
        `${bookHref({ stay, roomType: null, ratePlan: null }, "room")}&notice=not_available`,
      );
      return;
    }
    if (result.kind === "unknown_outcome" && attemptKey) setUnknownLock(attemptKey);
    inFlight.current = false;
    setFailure(result);
    setSubmitting(false);
  }

  if (!plan) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Choose a room and rate first</AlertTitle>
        <AlertDescription>
          <Link href={link("room")} className="underline">
            Back to rooms
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {shownFailure && (
        <div ref={alertRef} tabIndex={-1} className="outline-none">
          <FailureAlert failure={shownFailure} link={link} />
        </div>
      )}

      {stay && (
        <Section title="Stay" href={link("stay")} changeLabel="stay dates and guests">
          <p>
            {formatDate(stay.checkIn)} to {formatDate(stay.checkOut)} (
            {plural(nightsBetween(stay.checkIn, stay.checkOut), "night")})
          </p>
          <p>
            {plural(stay.adults, "adult")}, {plural(stay.children, "child", "children")},{" "}
            {plural(stay.rooms, "room")}
          </p>
        </Section>
      )}

      <Section title="Room and rate" href={link("room")} changeLabel="room and rate">
        <p>{roomTypeName}</p>
        <p>{plan.name}</p>
        <p className="text-muted-foreground">{plan.cancellation_terms}</p>
        <p>
          {formatPkr(Number(plan.nightly_rate))} per room per night
        </p>
        <p className="text-base font-semibold">
          Total for {plural(stay?.rooms ?? 1, "room")}
          {nights > 0 && `, ${plural(nights, "night")}`}: {formatPkr(Number(plan.total_price))}
          {currency !== "PKR" && ` (${currency})`}
        </p>
        <p className="text-muted-foreground">Rates are quoted in Pakistani Rupees (PKR).</p>
      </Section>

      <Section title="Guest details" href={link("guest")} changeLabel="guest details">
        <p>{guest.full_name}</p>
        <p>{guest.email}</p>
        {guest.phone && <p>{guest.phone}</p>}
        {guest.special_requests && (
          <p className="whitespace-pre-line text-muted-foreground">
            Special requests: {guest.special_requests}
          </p>
        )}
      </Section>

      <section className="rounded-xl border bg-card p-6 shadow-sm" aria-labelledby="review-policies">
        <h3 id="review-policies" className="text-xl">
          Policies
        </h3>
        <div className="mt-3 grid gap-6 text-sm leading-6 sm:grid-cols-2">
          {checkTimes && (
            <ul className="list-disc space-y-1 pl-5">
              {checkTimes.items.slice(0, 2).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          <p>
            <span className="font-medium">{plan.name}:</span> {plan.cancellation_terms}
          </p>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          <Link href="/about#policies" className="underline">
            All policies
          </Link>
        </p>
      </section>

      <div className="space-y-3">
        <Button
          onClick={confirm}
          disabled={locked}
          aria-busy={submitting}
          className="h-11 w-full px-6 text-base sm:w-auto"
        >
          {submitting ? "Confirming..." : "Confirm booking"}
        </Button>
        <p className="text-sm text-muted-foreground">
          By confirming you agree to the cancellation terms above. No payment is taken online.
        </p>
        {lockedByUnknown ? (
          <Button
            variant="outline"
            className="h-11 px-6"
            onClick={() => {
              clearAll();
              router.push("/book");
            }}
          >
            Start a new booking
          </Button>
        ) : (
          <Button
            variant="ghost"
            className="h-auto px-0 text-sm underline"
            onClick={clearAll}
            disabled={locked}
          >
            Clear my saved details
          </Button>
        )}
      </div>
    </div>
  );
}

function FailureAlert({ failure, link }: { failure: Failure; link: (step: Step) => string }) {
  if (failure.kind === "validation") {
    const entries = Object.entries(failure.fieldErrors);
    const guestFix = entries.some(([k]) => k !== "stay");
    const stayFix = entries.some(([k]) => k === "stay");
    return (
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>Please fix these details</AlertTitle>
        <AlertDescription>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {entries.flatMap(([key, msgs]) =>
              msgs.map((m) => (
                <li key={`${key}-${m}`}>
                  {FIELD_LABELS[key] ?? key}: {m}
                </li>
              )),
            )}
            {failure.formErrors.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <p className="mt-2 flex gap-4">
            {guestFix && (
              <Link href={link("guest")} className="font-medium underline">
                Edit guest details
              </Link>
            )}
            {(stayFix || entries.length === 0) && (
              <Link href={link("stay")} className="font-medium underline">
                Edit stay
              </Link>
            )}
          </p>
        </AlertDescription>
      </Alert>
    );
  }
  if (failure.kind === "rate_limited") {
    return (
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>Too many requests right now</AlertTitle>
        <AlertDescription>
          <p>Your booking was not made. Please wait a minute, then press Confirm again.</p>
        </AlertDescription>
      </Alert>
    );
  }
  if (failure.kind === "unknown_outcome") {
    return (
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>We could not confirm whether your booking was made</AlertTitle>
        <AlertDescription>
          <p>
            The booking service did not answer in time. Your booking may or may
            not have been created, so please do not submit again. Contact our
            reservations team to check. If you already have a booking reference,
            you can look it up instead.
          </p>
          <p className="mt-2">
            <Link href="/book/confirmation" className="font-medium underline">
              Find a booking by reference
            </Link>
          </p>
          <ContactLines />
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>Booking is temporarily unavailable</AlertTitle>
      <AlertDescription>
        <p>Your booking was not made. You can try again shortly, or contact our reservations team.</p>
        <ContactLines />
      </AlertDescription>
    </Alert>
  );
}
