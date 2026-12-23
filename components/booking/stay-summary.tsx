"use client";

import { ChevronUpIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { bookHref, nightsBetween, type BookingState, type Step } from "@/lib/booking/params";
import { formatDate, formatPkr, plural } from "@/lib/format";
import type { RatePlanOption } from "@/types/booking";

interface SummaryProps {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
  roomTypeName: string | null;
  plan?: RatePlanOption | null;
}

function Row({
  label,
  href,
  children,
}: {
  label: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
        <dd className="mt-1 text-sm leading-6">{children}</dd>
      </div>
      <Link href={href} className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline">
        Change<span className="sr-only"> {label.toLowerCase()}</span>
      </Link>
    </div>
  );
}

function SummaryBody({ state, roomTypeName, plan }: SummaryProps) {
  const { stay } = state;
  const link = (step: Step) => bookHref(state, step);
  return (
    <dl className="divide-y">
      <Row label="Dates" href={link("stay")}>
        {stay ? (
          <>
            {formatDate(stay.checkIn)} to {formatDate(stay.checkOut)}
            <span className="block text-muted-foreground">
              {plural(nightsBetween(stay.checkIn, stay.checkOut), "night")}
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">Not selected</span>
        )}
      </Row>
      <Row label="Guests" href={link("stay")}>
        {stay ? (
          <>
            {plural(stay.adults, "adult")}, {plural(stay.children, "child", "children")}
            <span className="block text-muted-foreground">{plural(stay.rooms, "room")}</span>
          </>
        ) : (
          <span className="text-muted-foreground">Not selected</span>
        )}
      </Row>
      <Row label="Room" href={link("room")}>
        {roomTypeName ? (
          roomTypeName
        ) : (
          <span className="text-muted-foreground">Not selected</span>
        )}
      </Row>
      <Row label="Rate" href={link("rate")}>
        {plan ? (
          <>
            {plan.name}
            <span className="block text-muted-foreground">
              {formatPkr(Number(plan.nightly_rate))} per room per night
            </span>
            <span className="block font-semibold">
              {formatPkr(Number(plan.total_price))} total{state.stay ? ` for ${plural(state.stay.rooms, "room")}` : ""}
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">Not selected</span>
        )}
      </Row>
    </dl>
  );
}

export function StaySummary(props: SummaryProps) {
  return (
    <>
      <aside
        aria-label="Your stay"
        className="sticky top-24 hidden rounded-xl border bg-card p-6 shadow-sm lg:block"
      >
        <h2 className="text-xl">Your stay</h2>
        <div className="mt-2">
          <SummaryBody {...props} />
        </div>
      </aside>

      <div
        data-bottom-bar
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden"
      >
        <Sheet>
          <SheetTrigger
            render={<Button variant="outline" className="h-11 w-full justify-between px-4 text-base" />}
          >
            <span>Your stay</span>
            <ChevronUpIcon aria-hidden />
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-xl">Your stay</SheetTitle>
              <SheetDescription>Review or change your details.</SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-6">
              <SummaryBody {...props} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
