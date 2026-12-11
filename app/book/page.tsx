import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { BookingFlow } from "@/components/booking/booking-flow";
import { BookingSkeleton } from "@/components/booking/booking-skeleton";
import { Container } from "@/components/layout/section";
import { searchAvailability } from "@/lib/api/availability";
import { getRoomTypes } from "@/lib/api/rooms";
import { parseBookingParams, todayIso } from "@/lib/booking/params";

export const metadata: Metadata = {
  title: "Book your stay",
  description: "Search rooms and book your stay at The Cove House Karachi.",
};

async function BookContent({
  searchParams,
}: {
  searchParams: PageProps<"/book">["searchParams"];
}) {
  const params = await searchParams;
  // Today depends on the request time, so render this part per request.
  await connection();
  const state = parseBookingParams(params, todayIso());
  const [availability, roomTypes] = await Promise.all([
    // The stay step needs no availability; later steps read Django's result.
    state.stay && state.step !== "stay"
      ? searchAvailability(state.stay)
      : Promise.resolve(null),
    getRoomTypes()
      .then((types) =>
        types.map((t) => ({
          id: t.id,
          name: t.name_display,
          bed: t.bed_configuration,
          capacity: t.capacity,
        })),
      )
      .catch(() => []),
  ]);
  return <BookingFlow state={state} availability={availability} roomTypes={roomTypes} />;
}

export default function BookPage(props: PageProps<"/book">) {
  return (
    <>
      <Container className="pt-10 md:pt-14">
        <h1 className="text-4xl md:text-5xl">Book your stay</h1>
      </Container>
      <Suspense fallback={<BookingSkeleton />}>
        <BookContent searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
