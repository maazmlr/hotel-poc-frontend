"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { MainNav } from "@/components/layout/main-nav";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="size-10 md:hidden" aria-label="Open menu" />
        }
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle className="text-xl">{site.shortName}</SheetTitle>
          <SheetDescription>{site.location}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-6 px-4 pb-6">
          <MainNav orientation="vertical" onNavigate={() => setOpen(false)} />
          <Link
            href="/book"
            onClick={() => setOpen(false)}
            className={cn(buttonVariants(), "mt-auto h-11 w-full text-base")}
          >
            Book your stay
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
