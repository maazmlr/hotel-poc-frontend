import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, Share2Icon } from "lucide-react";
import type { ReactNode } from "react";

import { contact } from "@/content/site";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary" aria-hidden>
        {icon}
      </span>
      <div>
        <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
        <dd className="mt-1 text-base leading-7">{children}</dd>
      </div>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <span className="ml-1 text-sm text-muted-foreground">({children})</span>;
}

export function ContactDetails() {
  return (
    <dl className="grid gap-6 sm:grid-cols-2">
      <Row icon={<MapPinIcon className="size-5" />} label="Address">
        {contact.address}
      </Row>
      <Row icon={<PhoneIcon className="size-5" />} label="Phone">
        <a href={contact.phoneHref} className="hover:underline">{contact.phone}</a>
        <Note>{contact.phoneNote}</Note>
      </Row>
      <Row icon={<MailIcon className="size-5" />} label="Email">
        <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
        <Note>{contact.emailNote}</Note>
      </Row>
      <Row icon={<ClockIcon className="size-5" />} label="Reception">
        {contact.reception}
        <Note>{contact.receptionNote}</Note>
      </Row>
      <Row icon={<ClockIcon className="size-5" />} label="Reservation enquiries">
        {contact.enquiries}
        <Note>{contact.enquiriesNote}</Note>
      </Row>
      <Row icon={<Share2Icon className="size-5" />} label="Social">
        Instagram {contact.instagram}, Facebook {contact.facebook}
        <Note>Sample</Note>
      </Row>
    </dl>
  );
}
