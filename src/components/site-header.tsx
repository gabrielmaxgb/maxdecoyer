"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { BrandLockup } from "@/components/brand-mark";
import { LanguageToggle } from "@/components/language-toggle";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLanguage } from "@/lib/language";
import { isInside } from "@/lib/routes";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const links = [
    { href: "/arquivo", label: t.navArchive },
    { href: "/sessao", label: t.navFilm },
    { href: "/info", label: t.navAbout },
    { href: "/contato", label: t.navContact },
  ];

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-background focus:px-4 focus:py-3"
      >
        {t.skip}
      </a>
      <header
        className={cn(
          "site-header fixed inset-x-0 top-0 z-40 h-[var(--header-height)] transition-colors duration-500",
          // Over the wall it stays clear, so it never cuts the photographs.
          scrolled && !home ? "bg-background/92" : "bg-transparent"
        )}
      >
        <div className="flex h-full items-center justify-between px-5 md:px-10 lg:px-14">
          <Link
            href="/"
            aria-current={home ? "page" : undefined}
            className="site-brand -ml-1 flex h-11 items-center px-1"
          >
            <BrandLockup />
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            <nav className="flex items-center gap-2 text-[15px]">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isInside(pathname, link.href) ? "page" : undefined}
                  className="nav-link flex h-11 items-center px-3"
                >
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
            <LanguageToggle />
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="-mr-3 flex size-12 items-center justify-center md:hidden"
              aria-label={t.openMenu}
            >
              <Menu className="size-6" strokeWidth={1.25} />
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              aria-describedby={undefined}
              className="gap-0 border-0 bg-background data-[side=right]:w-full data-[side=right]:sm:max-w-none"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex h-[var(--header-height)] shrink-0 items-center justify-between px-5">
                <BrandLockup />
                <SheetClose
                  className="-mr-3 flex size-12 items-center justify-center"
                  aria-label={t.closeMenu}
                >
                  <X className="size-6" strokeWidth={1.25} />
                </SheetClose>
              </div>
              <nav className="flex flex-1 flex-col justify-center gap-1 px-5">
                {[{ href: "/", label: t.navHome }, ...links].map((link) => {
                  const active = link.href === "/" ? home : isInside(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className="w-fit py-1 font-serif text-[clamp(3rem,17vw,5.5rem)] leading-[1.05] font-light tracking-tight text-muted-foreground aria-[current=page]:text-foreground"
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="flex items-center justify-between px-5 pb-6">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-11 items-center text-[15px] text-muted-foreground"
                >
                  {INSTAGRAM_HANDLE}
                </a>
                <LanguageToggle />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  );
}
