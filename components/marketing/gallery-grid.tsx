"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export interface GalleryImage {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
}

export function GalleryGrid({
  images,
  variant = "grid",
}: {
  images: readonly GalleryImage[];
  variant?: "grid" | "strip";
}) {
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;
  const current = active !== null ? images[active] : null;

  function step(delta: number) {
    setActive((i) => (i === null ? i : (i + delta + images.length) % images.length));
  }

  return (
    <>
      <ul
        className={
          variant === "strip"
            ? "grid grid-cols-2 gap-3 md:grid-cols-4"
            : "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4"
        }
      >
        {images.map((image, index) => (
          <li key={image.src}>
            <button
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View larger: ${image.caption}`}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open} onOpenChange={(next) => !next && setActive(null)}>
        <DialogContent
          className="gap-3 p-3 sm:max-w-4xl"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
        >
          <DialogTitle className="sr-only">{current?.caption ?? "Gallery image"}</DialogTitle>
          <DialogDescription className="sr-only">
            Use the left and right arrow keys to browse images. Press Escape to close.
          </DialogDescription>
          {current && (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-secondary">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="(min-width: 1024px) 896px, 100vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" size="icon-lg" className="size-11" aria-label="Previous image" onClick={() => step(-1)}>
              <ChevronLeftIcon />
            </Button>
            <p className="text-center text-sm text-muted-foreground" aria-live="polite">
              {current?.caption}
              {active !== null && ` (${active + 1} of ${images.length})`}
            </p>
            <Button variant="outline" size="icon-lg" className="size-11" aria-label="Next image" onClick={() => step(1)}>
              <ChevronRightIcon />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
