import { ArrowLeftIcon, BedDoubleIcon, BathIcon, RulerIcon, UsersIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/layout/section";
import { AmenityList } from "@/components/rooms/amenity-list";
import { buttonVariants } from "@/components/ui/button";
import { getRoomExtras } from "@/content/site";
import { formatPkr } from "@/lib/format";
import type { RoomCatalogItem } from "@/lib/api/rooms";
import { cn } from "@/lib/utils";

export function RoomTypeDetail({ item }: { item: RoomCatalogItem }) {
  const { type, fromRate } = item;
  const extras = getRoomExtras(type.name);
  return (
    <Container className="py-10 md:py-16">
      <Link
        href="/rooms"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden /> All rooms
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-secondary">
          {extras && (
            <Image
              src={extras.image.src}
              alt={extras.image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
        <div>
          <h1 className="text-5xl md:text-6xl">{type.name_display}</h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground">{type.description}</p>

          <div className="mt-6 rounded-xl border bg-card p-6 shadow-sm">
            {fromRate !== null ? (
              <p>
                <span className="block text-sm font-medium text-muted-foreground">From</span>
                <span className="text-2xl font-semibold">{formatPkr(fromRate)}</span>
                <span className="text-muted-foreground"> / night</span>
              </p>
            ) : (
              <p className="text-muted-foreground">Rate on request</p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              Lowest nightly rate across rooms of this type. Final rates and availability are confirmed when you book.
            </p>
            <Link
              href={`/book?roomType=${type.id}`}
              className={cn(buttonVariants(), "mt-5 h-11 w-full text-base")}
            >
              Book this room
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <section aria-labelledby="room-facts">
          <h2 id="room-facts" className="text-3xl">Room details</h2>
          <ul className="mt-5 space-y-3 text-base">
            <li className="flex items-center gap-3">
              <BedDoubleIcon className="size-5 text-muted-foreground" aria-hidden />
              {type.bed_configuration}
            </li>
            <li className="flex items-center gap-3">
              <UsersIcon className="size-5 text-muted-foreground" aria-hidden />
              Sleeps {type.capacity} guests (maximum {type.max_capacity})
            </li>
            {extras && (
              <li className="flex items-center gap-3">
                <RulerIcon className="size-5 text-muted-foreground" aria-hidden />
                {extras.sizeSqFt} sq. ft.
              </li>
            )}
            <li className="flex items-center gap-3">
              <BathIcon className="size-5 text-muted-foreground" aria-hidden />
              {type.has_private_bathroom ? "Private bathroom" : "Shared bathroom"}
            </li>
          </ul>
        </section>
        <section aria-labelledby="room-amenities">
          <h2 id="room-amenities" className="text-3xl">Amenities</h2>
          <div className="mt-5">
            <AmenityList amenities={type.amenities} />
          </div>
        </section>
      </div>
    </Container>
  );
}
