import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingConfirmation } from "@/components/booking/booking-confirmation";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Booking confirmation",
  robots: { index: false },
};

async function ConfirmationContent({
  searchParams,
}: {
  searchParams: PageProps<"/book/confirmation">["searchParams"];
}) {
  const params = await searchParams;
  const ref = Array.isArray(params.ref) ? params.ref[0] : params.ref;
  return <BookingConfirmation reference={ref?.trim().slice(0, 64) || null} />;
}

export default function ConfirmationPage(props: PageProps<"/book/confirmation">) {
  return (
    <>
      <PageHero title="Booking confirmation" />
      <Section>
        <Suspense fallback={<Skeleton className="h-40 w-full max-w-2xl" />}>
          <ConfirmationContent searchParams={props.searchParams} />
        </Suspense>
      </Section>
    </>
  );
}
