import Image from "next/image";

import { BookingBar } from "@/components/booking/booking-bar";
import { Container } from "@/components/layout/section";
import { images, site } from "@/content/site";

export function Hero() {
  return (
    <section className="relative isolate bg-footer text-white">
      <Image
        src={images.hero.src}
        alt={images.hero.alt}
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[50%_35%]"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(8_18_32/0.85),rgb(8_18_32/0.35)_55%,rgb(8_18_32/0.15)),linear-gradient(to_right,rgb(8_18_32/0.7),rgb(8_18_32/0.25)_55%,transparent_80%)]" aria-hidden />
      <Container className="flex min-h-[34rem] flex-col justify-end pt-24 pb-8 md:min-h-[calc(70svh-4rem)] md:pb-0">
        <div className="max-w-2xl">
          <h1 className="text-[2.75rem] leading-[1.02] text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.35)] sm:text-6xl md:text-7xl">
            {site.tagline}
          </h1>
          <p className="mt-4 text-lg font-medium text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.5)]">
            A {site.type.toLowerCase()} in Clifton, Karachi.
          </p>
        </div>
        <div className="relative z-10 mt-8 md:mt-10 md:translate-y-1/2">
          <BookingBar variant="hero" />
        </div>
      </Container>
    </section>
  );
}

