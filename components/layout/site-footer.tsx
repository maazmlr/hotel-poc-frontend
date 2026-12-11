import Link from "next/link";

import { Container } from "@/components/layout/section";
import { contact, nav, site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="bg-footer text-white">
      <Container className="grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="text-xl font-bold tracking-tight">
            {site.name}
          </p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/70">
            {site.tagline}
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-semibold">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/book" className="text-white/80 hover:text-white">
                Book
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold">Contact</p>
          <address className="mt-4 space-y-2 text-sm not-italic text-white/80">
            <p>{contact.address}</p>
            <p>
              <a href={contact.phoneHref} className="hover:text-white">
                {contact.phone}
              </a>
            </p>
            <p>{contact.email}</p>
          </address>
        </div>
      </Container>
      <div className="border-t border-primary-foreground/10">
        <Container className="flex flex-col gap-1 py-5 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>
            &copy; {site.name}
          </p>
          <p>Sample content for demonstration. Contact details are placeholders.</p>
        </Container>
      </div>
    </footer>
  );
}
