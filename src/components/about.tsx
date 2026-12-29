"use client";

import Link from "next/link";

import { Print } from "@/components/print";
import { Rise } from "@/components/rise";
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
    <section className="grid gap-x-10 gap-y-14 px-5 pt-[calc(var(--header-height)+1rem)] pb-12 md:grid-cols-12 md:px-10 lg:px-14">
      <div className="flex flex-col justify-between gap-14 md:col-span-7">
        <h1 className="font-serif text-[clamp(3.75rem,11vw,10.5rem)] leading-[0.82] font-light tracking-tight text-balance">
          <Rise>{t.aboutTitle}</Rise>
        </h1>
        <div data-fade className="max-w-[34rem]">
          <p lang="en" className="font-serif text-[1.75rem] leading-[1.25] font-light whitespace-pre-line italic md:text-[2.25rem]">
            {t.aboutBody}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-1 text-base">
            <Link href="/contato" className="text-link">
              {t.commissionLink}
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
            >
              {INSTAGRAM_HANDLE}
            </a>
            <a
              href={GABRIEL_URL}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
            >
              {GABRIEL_HANDLE}
            </a>
          </div>
        </div>
      </div>

      <figure data-fade className="self-end md:col-span-5 md:justify-self-end">
        {/* The file is a phone screenshot with black bars; this frame leaves them out. */}
        <Print
          photo={aboutPortrait}
          alt={aboutPortrait.alt[locale]}
          priority
          className="aspect-[473/628] object-cover"
        />
        <figcaption
          lang="en"
          className="mt-4 font-serif text-xl font-light text-muted-foreground italic"
        >
          {t.aboutPhotoNote}
        </figcaption>
      </figure>
    </section>
  );
}
