"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLanguage } from "@/lib/language";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  const { t } = useLanguage();
  const pathname = usePathname();

  return (
    <footer className="flex items-center justify-between gap-x-8 px-5 pt-10 pb-6 text-sm text-muted-foreground md:px-10 lg:px-14">
      <p className="hidden sm:block">{SITE_NAME}</p>
      <div className="flex flex-1 items-center justify-between gap-6 sm:flex-none">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 items-center transition-colors hover:text-foreground"
        >
          {INSTAGRAM_HANDLE}
        </a>
        {pathname === "/contato" ? null : (
          <Link
            href="/contato"
            className="flex h-11 items-center text-foreground transition-opacity hover:opacity-70"
          >
            {t.commissionLink}
          </Link>
        )}
      </div>
    </footer>
  );
}
