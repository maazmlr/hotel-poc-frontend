import Link from "next/link";
import { Suspense } from "react";

import { MainNav, NavLinks } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Container } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-foreground"
        >
          {site.name}
        </Link>
        <div className="hidden md:block">
          <Suspense fallback={<NavLinks />}>
            <MainNav />
          </Suspense>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/book"
            className={cn(buttonVariants(), "hidden h-10 px-5 md:inline-flex")}
          >
            Book now
          </Link>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
