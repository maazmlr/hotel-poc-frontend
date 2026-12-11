import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { ContactDetails } from "@/components/marketing/contact-details";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact The Cove House Karachi for bookings, availability and general enquiries.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact The Cove House"
        description="For bookings, availability and general enquiries, contact our reservations team."
      />
      <Section>
        <ContactDetails />
        <p className="mt-10 text-xs text-muted-foreground">
          Phone, email, social handles and hours are placeholder or sample values.
        </p>
      </Section>
    </>
  );
}
