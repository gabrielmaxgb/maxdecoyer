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
        <h1
          lang="en"
          className="font-serif text-[clamp(2.75rem,15vw,5rem)] leading-[1.02] font-light tracking-tight italic md:text-[clamp(3.5rem,8vw,8.5rem)]"
        >
          {t.aboutBody.split("\n").map((line) => (
            <span key={line} className="block whitespace-nowrap">
              <Rise>{line}</Rise>
            </span>
          ))}
        </h1>
        <div data-fade>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-1 text-base">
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
