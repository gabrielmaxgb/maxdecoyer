"use client";

import { Print } from "@/components/print";
import { useLanguage } from "@/lib/language";
import { heroPhoto } from "@/lib/photos";

export function Hero() {
  const { locale, t } = useLanguage();

  return (
    <section
      id="topo"
      className="flex min-h-dvh flex-col justify-between px-5 pb-12 pt-28 md:px-10 md:pb-16 lg:px-14"
    >
      <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground">
        {t.heroKicker}
      </p>

      <div className="mt-16 grid items-end gap-12 md:mt-20 md:grid-cols-12 md:gap-8">
        <figure className="md:col-span-5">
          <Print photo={heroPhoto} alt={heroPhoto.alt[locale]} priority />
        </figure>

        <div className="md:col-span-6 md:col-start-7">
          <h1 className="font-serif text-[clamp(2.75rem,8vw,6.5rem)] font-light leading-[0.85] tracking-tight">
            {t.heroTitle}
          </h1>
          <p className="font-serif mt-6 text-2xl font-light italic md:text-3xl">
            {t.heroLead}
          </p>
          <a
            href="#arquivo"
            className="mt-12 inline-flex items-center gap-3 text-[10px] tracking-[0.32em] uppercase opacity-60 transition-opacity hover:opacity-100"
          >
            <span className="block h-12 w-px bg-foreground/60" aria-hidden />
            {t.scroll}
          </a>
        </div>
      </div>
    </section>
  );
}
