import Link from "next/link";

import { Container } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <Container className="py-24 text-center md:py-32">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-4 text-5xl md:text-6xl">Page not found</h1>
      <p className="mx-auto mt-5 max-w-md text-base leading-7 text-muted-foreground">
        We could not find the page you were looking for. It may have moved, or the address may be incorrect.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/" className={cn(buttonVariants(), "h-11 px-6")}>Back to home</Link>
        <Link href="/rooms" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6")}>View rooms</Link>
      </div>
    </Container>
  );
}
