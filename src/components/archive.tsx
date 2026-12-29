"use client";

import { InstagramCta } from "@/components/instagram-cta";
import { PhotoGrid } from "@/components/photo-grid";
import { Rise } from "@/components/rise";
import { useLanguage } from "@/lib/language";

export function Archive() {
  const { t } = useLanguage();

  return (
    <>
      <h1 className="px-5 pt-[calc(var(--header-height)+1rem)] pb-7 font-serif text-[clamp(4rem,13vw,12rem)] leading-[0.8] font-light tracking-tight md:px-10 md:pb-14 lg:px-14">
        <Rise>{t.archiveTitle}</Rise>
      </h1>
      <PhotoGrid fades />
      <InstagramCta />
    </>
  );
}
