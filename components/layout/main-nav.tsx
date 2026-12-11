"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { nav } from "@/content/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

interface NavProps {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

/** Reads the pathname, so it must render inside <Suspense>. */
export function MainNav(props: NavProps) {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} {...props} />;
}

/** Pathname-free rendering, used as the Suspense fallback (no active state). */
export function NavLinks({
  pathname = "",
  orientation = "horizontal",
  onNavigate,
}: NavProps & { pathname?: string }) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        "flex",
        orientation === "horizontal" ? "items-center gap-1" : "flex-col gap-1",
      )}
    >
      {nav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-3 text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              orientation === "horizontal" ? "py-2" : "py-3 text-base",
              active ? "text-foreground" : "text-muted-foreground",
              active && orientation === "horizontal" && "underline decoration-primary decoration-2 underline-offset-[22px]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
