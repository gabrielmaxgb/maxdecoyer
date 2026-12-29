"use client";

import Link from "next/link";

import { useLanguage } from "@/lib/language";

export function Missing() {
  const { t } = useLanguage();

  return (
    <section className="flex min-h-[80svh] flex-col justify-end px-5 pt-[var(--header-height)] pb-16 md:px-10 lg:px-14">
      <h1 className="font-serif text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] font-light tracking-tight text-balance">
        {t.missingTitle}
      </h1>
      <Link href="/arquivo" className="text-link mt-8 w-fit text-base">
        {t.seeArchive}
      </Link>
    </section>
  );
}
