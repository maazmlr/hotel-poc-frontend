import { ArrowRightIcon, BedDoubleIcon, RulerIcon, UsersIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { getRoomExtras } from "@/content/site";
import { formatPkr } from "@/lib/format";
import type { RoomCatalogItem } from "@/lib/api/rooms";

export function RoomTypeCard({ item }: { item: RoomCatalogItem }) {
  const { type, fromRate } = item;
  const extras = getRoomExtras(type.name);
  return (
    <article className="group relative flex flex-col rounded-2xl outline-offset-4 focus-within:outline-2 focus-within:outline-ring">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
        {extras && (
          <Image
            src={extras.image.src}
            alt={extras.image.alt}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <h3 className="text-xl">
          <Link
            href={`/rooms/${type.id}`}
            className="outline-none after:absolute after:inset-0 group-hover:text-primary"
          >
            {type.name_display}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {type.description}
        </p>
        <ul className="mt-3 mb-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          <li className="flex items-center gap-2">
            <BedDoubleIcon className="size-4 text-muted-foreground" aria-hidden />
            {type.bed_configuration}
          </li>
          <li className="flex items-center gap-2">
            <UsersIcon className="size-4 text-muted-foreground" aria-hidden />
            Sleeps {type.capacity} guests
          </li>
          {extras && (
            <li className="flex items-center gap-2">
              <RulerIcon className="size-4 text-muted-foreground" aria-hidden />
              {extras.sizeSqFt} sq. ft.
            </li>
          )}
        </ul>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t pt-4">
          <p>
            {fromRate !== null ? (
              <>
                <span className="text-sm text-muted-foreground">From </span>
                <span className="whitespace-nowrap">
                  <span className="text-lg font-bold">{formatPkr(fromRate)}</span>
                  <span className="text-sm text-muted-foreground"> / night</span>
                </span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">Rate on request</span>
            )}
          </p>
          <span
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary"
            aria-hidden
          >
            View room
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </article>
  );
}
