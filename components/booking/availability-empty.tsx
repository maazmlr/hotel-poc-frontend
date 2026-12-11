import { SearchXIcon } from "lucide-react";
import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { contact } from "@/content/site";
import { bookHref, type BookingState, type Step } from "@/lib/booking/params";
import { cn } from "@/lib/utils";
import type { AvailabilityResult } from "@/types/booking";

type LinkState = Pick<BookingState, "stay" | "roomType" | "ratePlan">;

export function ContactLines() {
  return (
    <ul className="mt-3 space-y-1 text-sm">
      <li>
        Phone:{" "}
        <a href={contact.phoneHref} className="font-medium underline">
          {contact.phone}
        </a>{" "}
        <span className="text-muted-foreground">({contact.phoneNote})</span>
      </li>
      <li>
        Email:{" "}
        <a href={`mailto:${contact.email}`} className="font-medium underline">
          {contact.email}
        </a>{" "}
        <span className="text-muted-foreground">({contact.emailNote})</span>
      </li>
      <li className="text-muted-foreground">
        Reservation enquiries: {contact.enquiries} ({contact.enquiriesNote})
      </li>
    </ul>
  );
}

/** Real "no results" state: Django answered 200 with an empty list. */
export function AvailabilityEmpty({ state }: { state: LinkState }) {
  return (
    <div className="space-y-4 rounded-xl border bg-card p-8 text-center">
      <SearchXIcon className="mx-auto size-8 text-muted-foreground" aria-hidden />
      <h3 className="text-xl">No rooms available for these dates</h3>
      <p className="text-sm text-muted-foreground">
        Try different dates or a different number of guests.
      </p>
      <Link
        href={bookHref(state, "stay")}
        className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6")}
      >
        Change dates or guests
      </Link>
    </div>
  );
}

/** Availability could not be loaded (Django down, rate limited or rejected). */
export function AvailabilityError({
  state,
  step,
  result,
}: {
  state: LinkState;
  step: Step;
  result: Exclude<AvailabilityResult, { status: "ok" }> | null;
}) {
  const invalid = result?.status === "invalid";
  const limited = result?.status === "rate_limited";
  return (
    <div className="space-y-6">
      <Alert variant="destructive">
        <AlertTitle>
          {invalid
            ? "We could not search with those details"
            : limited
              ? "Too many searches right now"
              : "We could not load availability"}
        </AlertTitle>
        <AlertDescription>
          {invalid ? (
            <p>{result.messages[0] ?? "Please check your dates and guests."}</p>
          ) : limited ? (
            <p>Please wait a minute and try again.</p>
          ) : (
            <>
              <p>
                Our booking service is not responding. Please try again, or
                contact our reservations team.
              </p>
              <ContactLines />
            </>
          )}
        </AlertDescription>
      </Alert>
      <div className="flex flex-col gap-3 sm:flex-row">
        {!invalid && (
          <Link
            href={bookHref(state, step)}
            className={cn(buttonVariants(), "h-11 px-6 text-base")}
          >
            Try again
          </Link>
        )}
        <Link
          href={bookHref(state, "stay")}
          className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6 text-base")}
        >
          Change dates or guests
        </Link>
      </div>
    </div>
  );
}

export function StepSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}
