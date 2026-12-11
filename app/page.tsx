import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Section } from "@/components/layout/section";
import { Hero } from "@/components/marketing/hero";
import { RoomGridSkeleton, RoomTypeGrid } from "@/components/rooms/room-type-grid";
import { images, site } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <Hero />

      <Section title="Choose your room" className="md:pt-28">
        <Suspense fallback={<RoomGridSkeleton />}>
          <RoomTypeGrid />
        </Suspense>
      </Section>

      <Section tone="muted">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-prose space-y-4 text-base leading-7 text-muted-foreground">
            <h2 className="mb-6 text-balance text-3xl text-foreground md:text-4xl">
              Comfort, convenience and personalised hospitality
            </h2>
            <p>{site.longDescription[2]}</p>
            <p>{site.longDescription[3]}</p>
            <Link
              href="/about"
              className="inline-block font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              More about the hotel
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
            <Image
              src={images.about.src}
              alt={images.about.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Section>
    </>
  );
}
