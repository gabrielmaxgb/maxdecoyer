"use client";

import { BrandMark } from "@/components/brand-mark";
import { useLanguage } from "@/lib/language";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="px-5 pb-10 md:px-10 lg:px-14">
      <div className="flex flex-col gap-4 border-t border-border pt-8 text-[11px] tracking-[0.16em] text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p className="flex items-center gap-2">
          <BrandMark className="size-4" />
          <span className="lowercase">{SITE_NAME}</span>
        </p>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="lowercase transition-opacity hover:text-foreground"
        >
          {INSTAGRAM_HANDLE}
        </a>
        <span className="sr-only">{t.footer}</span>
      </div>
    </footer>
  );
}
