"use client";

import Link from "next/link";

import { Container } from "@/components/layout/section";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Container className="py-24 text-center md:py-32">
      <h1 className="text-5xl md:text-6xl">Something went wrong</h1>
      <p className="mx-auto mt-5 max-w-md text-base leading-7 text-muted-foreground">
        An unexpected error occurred. Please try again, or return to the home page.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button className="h-11 px-6" onClick={() => retry()}>Try again</Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6")}>Back to home</Link>
      </div>
    </Container>
  );
}
