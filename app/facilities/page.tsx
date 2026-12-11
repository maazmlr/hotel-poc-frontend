import type { Metadata } from "next";
import Image from "next/image";

import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { images } from "@/content/site";

export const metadata: Metadata = {
  title: "Facilities",
  description: "Facilities and in-room amenities at The Cove House Karachi.",
};

export default function FacilitiesPage() {
  return (
    <>
      <PageHero
        title="Comfort, the essentials done well"
        description="Every room includes the essentials listed below, with a few extras in our Deluxe and Family rooms."
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <FeatureGrid />
          <figure className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary">
              <Image
                src={images.facilities.src}
                alt={images.facilities.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm text-muted-foreground">
              Sample photo for demonstration.
            </figcaption>
          </figure>
        </div>
      </Section>
    </>
  );
}
