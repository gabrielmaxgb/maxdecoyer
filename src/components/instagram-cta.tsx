"use client";

import { useLanguage } from "@/lib/language";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

export function InstagramCta() {
  const { t } = useLanguage();

  return (
    <section className="px-5 pt-20 pb-10 md:px-10 md:pt-32 lg:px-14">
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noreferrer"
        className="block w-fit transition-opacity hover:opacity-60"
      >
        <span className="text-base text-muted-foreground">{t.moreOnInstagram}</span>
        <span className="mt-2 block font-serif text-[clamp(2.75rem,10vw,8rem)] leading-[0.9] font-light tracking-tight">
          {INSTAGRAM_HANDLE}
        </span>
      </a>
    </section>
  );
}
