"use client";

import { PhotoGrid } from "@/components/photo-grid";
import { useLanguage } from "@/lib/language";

/** What the wall is made of, as a page: read aloud, by keyboard, and without 3D. */
export function Home() {
  const { t } = useLanguage();

  return (
    <section className="home">
      <h1 className="px-5 pt-[calc(var(--header-height)+1rem)] pb-3 font-serif text-[clamp(3.25rem,14vw,13rem)] leading-[0.9] font-light tracking-tight md:px-10 lg:px-14">
        {t.heroTitle}
      </h1>
      <p className="px-5 pb-10 font-serif text-2xl font-light italic md:px-10 lg:px-14">
        {t.heroLead}
      </p>
      <PhotoGrid />
    </section>
  );
}
