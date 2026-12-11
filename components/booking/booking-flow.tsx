"use client";

import { useEffect, useRef } from "react";

import { StepIndicator } from "@/components/booking/step-indicator";
import { StaySummary } from "@/components/booking/stay-summary";
import { GuestStep } from "@/components/booking/steps/guest-step";
import { RateStep } from "@/components/booking/steps/rate-step";
import { ReviewStep } from "@/components/booking/steps/review-step";
import { RoomStep, type RoomTypeName } from "@/components/booking/steps/room-step";
import { StayStep } from "@/components/booking/steps/stay-step";
import { StepSkeleton } from "@/components/booking/availability-empty";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Container } from "@/components/layout/section";
import { STEPS, type BookingState, type Step } from "@/lib/booking/params";
import { guestSchema } from "@/lib/booking/schemas";
import { hydrateBookingStore, useBookingStore } from "@/lib/booking/store";
import { findSelection } from "@/lib/booking/selection";
import type { AvailabilityResult } from "@/types/booking";

const STEP_TITLES: Record<Step, string> = {
  stay: "Your stay",
  room: "Choose a room",
  rate: "Choose a rate",
  guest: "Guest details",
  review: "Review and confirm",
};

export function BookingFlow({
  state,
  availability,
  roomTypes,
}: {
  state: BookingState;
  availability: AvailabilityResult | null;
  roomTypes: RoomTypeName[];
}) {
  const hydrated = useBookingStore((s) => s.hydrated);
  const guest = useBookingStore((s) => s.guest);
  const redirecting = useBookingStore((s) => s.redirecting);
  const headingRef = useRef<HTMLDivElement>(null);
  const lastStep = useRef<Step | null>(null);

  useEffect(() => {
    hydrateBookingStore();
  }, []);

  // Furthest-valid-step clamping. Steps after "stay" need a valid stay;
  // "review" additionally needs valid guest details.
  const guestValid = hydrated && guestSchema.safeParse(guest).success;
  const { room, plan } = findSelection(availability, state.roomType, state.ratePlan);
  const furthest = !state.stay
    ? 0
    : !room
      ? STEPS.indexOf("room")
      : !plan
        ? STEPS.indexOf("rate")
        : guestValid
          ? STEPS.length - 1
          : STEPS.indexOf("guest");
  const waitingForGuest = state.step === "review" && !hydrated && state.stay !== null;
  const clamped = STEPS.indexOf(state.step) > furthest && !waitingForGuest;
  const step: Step = waitingForGuest ? "review" : clamped ? STEPS[furthest] : state.step;
  const notice =
    state.notice ??
    (clamped && state.step === "review" && plan
      ? "Please complete your guest details before reviewing."
      : null);

  // Move focus to the step heading when the step changes.
  useEffect(() => {
    // Keyed on the requested step (the URL), so the automatic clamp after
    // hydration never steals focus; only user navigation does.
    if (lastStep.current !== null && lastStep.current !== state.step) {
      headingRef.current?.focus();
    }
    lastStep.current = state.step;
  }, [state.step]);

  // Booking just created: guest details are already cleared, so show a
  // neutral state instead of the clamped guest step while navigating.
  if (redirecting) {
    return (
      <Container className="pb-28 pt-10 lg:pb-16">
        <p role="status" className="text-lg">
          Your booking was received. Opening your confirmation...
        </p>
      </Container>
    );
  }

  const roomTypeName =
    state.roomType !== null
      ? (roomTypes.find((t) => t.id === state.roomType)?.name ?? room?.room_type_name ?? null)
      : null;

  return (
    <Container className="pb-28 pt-10 lg:pb-16">
      <StepIndicator state={state} current={step} furthest={furthest} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {/* Focus target on step change: announces the notice and the heading together. */}
          <div ref={headingRef} tabIndex={-1} className="outline-none">
            {notice && (
              <Alert className="mb-6" role="status">
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            )}
            <h2 className="mb-6 text-3xl md:text-4xl">{STEP_TITLES[step]}</h2>
          </div>

          {step === "stay" && <StayStep state={state} />}
          {step === "room" && (
            <RoomStep state={state} availability={availability} roomTypes={roomTypes} />
          )}
          {step === "rate" && <RateStep state={state} availability={availability} />}
          {step === "guest" &&
            (hydrated ? <GuestStep state={state} /> : <StepSkeleton />)}
          {step === "review" &&
            (hydrated ? (
              <ReviewStep
                state={state}
                roomTypeName={roomTypeName}
                plan={plan}
                currency={availability?.status === "ok" ? availability.data.currency : "PKR"}
                nights={availability?.status === "ok" ? availability.data.nights : 0}
              />
            ) : (
              <StepSkeleton />
            ))}
        </div>

        <div>
          <StaySummary state={state} roomTypeName={roomTypeName} plan={plan} />
        </div>
      </div>
    </Container>
  );
}
