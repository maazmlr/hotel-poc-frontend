import type { Metadata } from "next";
import Image from "next/image";

import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { images, policies, policiesNotice, site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: site.shortDescription,
};

export default function AboutPage() {
  return (
    <>
      <PageHero title={site.name} description={site.tagline} />

      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            {site.longDescription.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <dl className="mt-8 grid grid-cols-2 gap-6 border-t pt-6 text-foreground">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Rooms</dt>
                <dd className="mt-1">{site.totalRooms}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Languages</dt>
                <dd className="mt-1">{site.languages.join(", ")}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-sm font-medium text-muted-foreground">Ideal for</dt>
                <dd className="mt-1">{site.targetGuests.join(", ")}</dd>
              </div>
            </dl>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-secondary">
            <Image
              src={images.about.src}
              alt={images.about.alt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Section>

      <Section
        id="policies"
        tone="muted"
        title="Hotel policies"
        description={policiesNotice}
      >
        <div className="grid gap-6 md:grid-cols-2">
          {policies.map((policy) => (
            <section key={policy.title} className="rounded-xl border bg-card p-6 shadow-sm">
              <h3 className="text-xl">{policy.title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
                {policy.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground">{site.sampleNotice}</p>
      </Section>
    </>
  );
}
