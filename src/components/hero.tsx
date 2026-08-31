"use client";

import Image from "next/image";

import { useLanguage } from "@/lib/language";
import { heroPhoto } from "@/lib/photos";

export function Hero() {
  const { locale, t } = useLanguage();

  return (
    <section
      id="topo"
      className="relative flex min-h-dvh flex-col justify-between overflow-hidden px-5 pb-14 pt-28 md:px-10 md:pb-20 lg:px-14"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src={heroPhoto.src}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover object-[center_35%] opacity-[0.22] saturate-0"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/45 to-background" />
        <div className="absolute inset-0 bg-background/45" />
      </div>

      <p className="relative text-[10px] tracking-[0.42em] uppercase text-muted-foreground">
        {t.heroKicker}
      </p>

      <div className="relative mt-auto max-w-4xl">
        <h1 className="font-serif text-[clamp(2.75rem,9vw,7rem)] font-light leading-[0.85] tracking-tight">
          {t.heroTitle}
        </h1>
        <p className="font-serif mt-7 text-2xl font-light italic text-foreground/85 md:text-3xl">
          {t.heroLead}
        </p>
        <span className="sr-only">{heroPhoto.alt[locale]}</span>
        <a
          href="#arquivo"
          className="mt-14 inline-flex items-center gap-3 text-[10px] tracking-[0.32em] uppercase opacity-50 transition-opacity hover:opacity-100"
        >
          <span className="block h-12 w-px bg-foreground/50" aria-hidden />
          {t.scroll}
        </a>
      </div>
    </section>
  );
}
