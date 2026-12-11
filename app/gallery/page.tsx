import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { GalleryGrid } from "@/components/marketing/gallery-grid";
import { gallery } from "@/content/site";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photo gallery of The Cove House Karachi. Sample images.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        title="A look inside"
        description="Select any photo to view it larger. Photos are sample images for demonstration."
      />
      <Section>
        <GalleryGrid images={gallery} />
      </Section>
    </>
  );
}
