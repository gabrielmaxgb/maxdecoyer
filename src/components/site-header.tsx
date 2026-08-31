"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";

import { LanguageToggle } from "@/components/language-toggle";
import { BrandLockup } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLanguage } from "@/lib/language";
import { INSTAGRAM_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#arquivo", label: t.navArchive },
    { href: "#sobre", label: t.navAbout },
    { href: "#contato", label: t.navContact },
    { href: INSTAGRAM_URL, label: t.navInstagram, external: true },
  ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 h-[var(--header-height)] transition-colors duration-500",
        scrolled ? "bg-background/90" : "bg-transparent"
      )}
    >
      <div className="flex h-full items-center justify-between px-5 md:px-10 lg:px-14">
        <a href="#topo" className="transition-opacity hover:opacity-70">
          <BrandLockup priority />
        </a>

        <nav className="hidden items-center gap-10 md:flex">
          {links.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] tracking-[0.22em] uppercase opacity-80 transition-opacity hover:opacity-100"
              >
                {link.label}
              </a>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-[11px] tracking-[0.22em] uppercase opacity-80 transition-opacity hover:opacity-100"
              >
                {link.label}
              </a>
            )
          )}
          <LanguageToggle />
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-none md:hidden"
              aria-label={t.openMenu}
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-border bg-background w-[min(100%,20rem)]"
          >
            <SheetHeader>
              <SheetTitle className="font-serif text-left font-light tracking-[0.18em] lowercase">
                <BrandLockup nameClassName="text-lg md:text-lg" />
              </SheetTitle>
            </SheetHeader>
            <nav className="mt-10 flex flex-col gap-6 px-4">
              {links.map((link) =>
                link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm tracking-[0.18em] uppercase"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm tracking-[0.18em] uppercase"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                )
              )}
              <LanguageToggle className="pt-4" />
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
