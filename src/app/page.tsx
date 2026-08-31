"use client";

import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Gallery } from "@/components/gallery";
import { Hero } from "@/components/hero";
import { InstagramCta } from "@/components/instagram-cta";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useLanguage } from "@/lib/language";

export default function Home() {
  const { t } = useLanguage();

  return (
    <>
      <a
        href="#arquivo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:px-4 focus:py-2"
      >
        {t.skip}
      </a>
      <SiteHeader />
      <main>
        <Hero />
        <Gallery />
        <About />
        <Contact />
        <InstagramCta />
      </main>
      <SiteFooter />
    </>
  );
}
