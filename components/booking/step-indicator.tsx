import Link from "next/link";

import { STEPS, STEP_LABELS, bookHref, type BookingState, type Step } from "@/lib/booking/params";
import { cn } from "@/lib/utils";

export function StepIndicator({
  state,
  current,
  furthest,
}: {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
  current: Step;
  /** Index of the furthest step the customer may open. */
  furthest: number;
}) {
  return (
    <nav aria-label="Booking progress">
      <p className="flex items-center justify-between text-sm sm:hidden" aria-hidden>
        <span className="font-semibold">{STEP_LABELS[current]}</span>
        <span className="text-muted-foreground">
          Step {STEPS.indexOf(current) + 1} of {STEPS.length}
        </span>
      </p>
      <div className="mt-2 flex gap-1.5 sm:hidden" aria-hidden>
        {STEPS.map((step, index) => (
          <span
            key={step}
            className={cn(
              "h-1 flex-1 rounded-full",
              index <= STEPS.indexOf(current) ? "bg-primary" : "bg-border",
            )}
          />
        ))}
      </div>
      <ol className="sr-only flex-wrap items-center gap-2 sm:not-sr-only sm:flex">
        {STEPS.map((step, index) => {
          const isCurrent = step === current;
          const reachable = index <= furthest;
          const body = (
            <>
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : reachable
                      ? "border-primary text-primary"
                      : "border-border text-muted-foreground",
                )}
                aria-hidden
              >
                {index + 1}
              </span>
              <span className={cn("whitespace-nowrap text-sm", isCurrent ? "font-medium" : "text-muted-foreground")}>
                {STEP_LABELS[step]}
              </span>
            </>
          );
          return (
            <li key={step} className="flex shrink-0 items-center gap-2">
              {reachable && !isCurrent ? (
                <Link
                  href={bookHref(state, step)}
                  className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {body}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  className="flex items-center gap-2"
                >
                  {body}
                </span>
              )}
              {index < STEPS.length - 1 && (
                <span className="hidden h-px w-6 bg-border sm:block" aria-hidden />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
