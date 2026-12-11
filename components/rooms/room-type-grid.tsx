import { RoomTypeCard } from "@/components/rooms/room-type-card";
import { RoomsUnavailable } from "@/components/rooms/rooms-unavailable";
import { Skeleton } from "@/components/ui/skeleton";
import { getRoomCatalog } from "@/lib/api/rooms";

export function RoomGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
      aria-busy="true"
      aria-label="Loading rooms"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border bg-card">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-6">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Async server component: fetches live from Django on every request. */
export async function RoomTypeGrid() {
  let catalog;
  try {
    catalog = await getRoomCatalog();
  } catch {
    return <RoomsUnavailable />;
  }
  if (catalog.length === 0) {
    return (
      <p className="text-muted-foreground">
        No room types are published at the moment. Please check back soon.
      </p>
    );
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {catalog.map((item) => (
        <RoomTypeCard key={item.type.id} item={item} />
      ))}
    </div>
  );
}
