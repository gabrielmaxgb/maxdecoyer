"use client";

import { useLanguage } from "@/lib/language";
import { INSTAGRAM_URL } from "@/lib/site";

export function InstagramCta() {
  const { t } = useLanguage();

  return (
    <section className="flex min-h-[70vh] flex-col justify-end px-5 py-24 md:min-h-[80vh] md:px-10 md:py-28 lg:px-14">
      <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground">
        {t.ctaBody}
      </p>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noreferrer"
        className="font-serif mt-6 block text-[clamp(2.75rem,10vw,8rem)] font-light leading-[0.85] tracking-tight transition-opacity hover:opacity-50"
      >
        {t.ctaTitle}
      </a>
    </section>
  );
}
