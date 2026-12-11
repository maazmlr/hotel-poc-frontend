import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { RoomGridSkeleton, RoomTypeGrid } from "@/components/rooms/room-type-grid";

export const metadata: Metadata = {
  title: "Rooms",
  description: "Standard, Twin, Deluxe and Family rooms at The Cove House Karachi.",
};

export default function RoomsPage() {
  return (
    <>
      <PageHero
        title="Rooms and rates"
        description="Every room has a private bathroom, air conditioning and Wi-Fi. Prices are in Pakistani Rupees (PKR)."
      />
      <Section>
        <Suspense fallback={<RoomGridSkeleton />}>
          <RoomTypeGrid />
        </Suspense>
      </Section>
    </>
  );
}
