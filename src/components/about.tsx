"use client";

import { Print } from "@/components/print";
import { useLanguage } from "@/lib/language";
import { aboutPortrait } from "@/lib/photos";
import {
  GABRIEL_HANDLE,
  GABRIEL_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from "@/lib/site";

export function About() {
  const { locale, t } = useLanguage();

  return (
    <section
      id="sobre"
      className="relative grid min-h-dvh scroll-mt-0 border-t border-border md:grid-cols-12"
    >
      <div className="flex flex-col justify-between px-5 py-16 md:col-span-5 md:px-10 md:py-24 lg:px-14">
        <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground">
          {t.aboutKicker}
        </p>
        <div className="mt-20 md:mt-0">
          <p className="font-serif text-4xl font-light italic leading-[1.15] md:text-5xl">
            {t.aboutTitle}
          </p>
          <p className="mt-4 text-[11px] tracking-[0.28em] uppercase text-muted-foreground">
            {t.aboutBody}
          </p>
          <div className="mt-16 flex flex-col gap-3 text-[12px] tracking-[0.12em] text-muted-foreground">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="w-fit transition-opacity hover:text-foreground"
            >
              {INSTAGRAM_HANDLE}
            </a>
            <a
              href={GABRIEL_URL}
              target="_blank"
              rel="noreferrer"
              className="w-fit transition-opacity hover:text-foreground"
            >
              {GABRIEL_HANDLE}
            </a>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-end px-5 pb-12 md:col-span-6 md:col-start-7 md:px-10 md:py-24 lg:px-14">
        <Print photo={aboutPortrait} alt={aboutPortrait.alt[locale]} />
        <p className="font-serif mt-6 text-xl font-light italic text-muted-foreground">
          {t.aboutPhotoNote}
        </p>
      </div>
    </section>
  );
}
