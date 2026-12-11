import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Container } from "@/components/layout/section";
import { RoomTypeDetail } from "@/components/rooms/room-type-detail";
import { RoomsUnavailable } from "@/components/rooms/rooms-unavailable";
import { Skeleton } from "@/components/ui/skeleton";
import { getRoomCatalogItem, type RoomCatalogItem } from "@/lib/api/rooms";

export const metadata: Metadata = {
  title: "Room details",
};

function DetailSkeleton() {
  return (
    <Container className="py-10 md:py-16" aria-busy="true">
      <Skeleton className="h-5 w-24" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Skeleton className="aspect-[4/3] w-full" />
        <div className="space-y-4">
          <Skeleton className="h-14 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </Container>
  );
}

async function RoomDetail({ params }: { params: PageProps<"/rooms/[id]">["params"] }) {
  const { id } = await params;
  let item: RoomCatalogItem | null;
  try {
    item = await getRoomCatalogItem(id);
  } catch {
    return (
      <Container className="py-16">
        <RoomsUnavailable />
      </Container>
    );
  }
  if (!item) notFound();
  return <RoomTypeDetail item={item} />;
}

export default function RoomPage(props: PageProps<"/rooms/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <RoomDetail params={props.params} />
    </Suspense>
  );
}
