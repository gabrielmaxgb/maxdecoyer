"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Print } from "@/components/print";
import { useLanguage } from "@/lib/language";
import { galleryPhotos, type Photo } from "@/lib/photos";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

const layouts = [
  "split-left",
  "plate",
  "offset",
  "split-right",
  "plate",
  "corner",
] as const;

type Layout = (typeof layouts)[number];

function Haiku({
  lines,
  number,
  large = false,
  align = "start",
}: {
  lines: Photo["haiku"];
  number: string;
  large?: boolean;
  align?: "start" | "end";
}) {
  return (
    <div
      className={
        align === "end"
          ? "flex flex-col items-end text-right"
          : "flex flex-col items-start"
      }
    >
      <p className="text-[10px] tracking-[0.32em] uppercase text-muted-foreground">
        {number}
      </p>
      <p
        className={
          large
            ? "font-serif mt-5 text-3xl font-light italic leading-snug md:text-5xl"
            : "font-serif mt-4 text-xl font-light italic leading-snug md:text-2xl"
        }
      >
        {lines.map((line, i) => (
          <span key={`${line}-${i}`} className="block">
            {line}
          </span>
        ))}
      </p>
    </div>
  );
}

function Spread({
  photo,
  index,
  locale,
}: {
  photo: Photo;
  index: number;
  locale: "pt" | "en";
}) {
  const layout: Layout = layouts[index] ?? "plate";
  const number = String(index + 1).padStart(2, "0");
  const alt = photo.alt[locale];

  if (layout === "split-left") {
    return (
      <article
        data-spread
        className="grid min-h-[88dvh] items-center gap-12 px-5 py-20 md:grid-cols-12 md:gap-8 md:px-10 md:py-28 lg:px-14"
      >
        <figure className="md:col-span-6">
          <Print photo={photo} alt={alt} priority={index === 0} />
        </figure>
        <div className="md:col-span-5 md:col-start-8">
          <Haiku lines={photo.haiku} number={number} />
        </div>
      </article>
    );
  }

  if (layout === "split-right") {
    return (
      <article
        data-spread
        className="grid min-h-[88dvh] items-center gap-12 px-5 py-20 md:grid-cols-12 md:gap-8 md:px-10 md:py-28 lg:px-14"
      >
        <div className="order-2 md:order-1 md:col-span-4">
          <Haiku lines={photo.haiku} number={number} />
        </div>
        <figure className="order-1 md:order-2 md:col-span-6 md:col-start-7">
          <Print photo={photo} alt={alt} />
        </figure>
      </article>
    );
  }

  if (layout === "offset") {
    return (
      <article
        data-spread
        className="grid min-h-[88dvh] items-start gap-16 px-5 py-24 md:grid-cols-12 md:px-10 md:py-32 lg:px-14"
      >
        <div className="md:col-span-5 md:pt-8">
          <Haiku lines={photo.haiku} number={number} large />
        </div>
        <figure className="md:col-span-5 md:col-start-8 md:justify-self-end md:pt-32">
          <Print photo={photo} alt={alt} maxWidth={Math.round(photo.width * 0.78)} />
        </figure>
      </article>
    );
  }

  if (layout === "corner") {
    return (
      <article
        data-spread
        className="grid min-h-[88dvh] gap-16 px-5 py-20 md:grid-cols-12 md:items-end md:px-10 md:py-28 lg:px-14"
      >
        <div className="md:col-span-5 md:self-start md:pt-10">
          <Haiku lines={photo.haiku} number={number} large />
        </div>
        <figure className="md:col-span-6 md:col-start-7">
          <Print photo={photo} alt={alt} maxWidth={Math.round(photo.width * 0.86)} />
        </figure>
      </article>
    );
  }

  return (
    <article
      data-spread
      className="flex min-h-[88dvh] flex-col items-center justify-center px-5 py-24 md:px-10"
    >
      <figure>
        <Print photo={photo} alt={alt} />
      </figure>
      <div className="mt-10">
        <Haiku lines={photo.haiku} number={number} align="end" />
      </div>
    </article>
  );
}

export function Gallery() {
  const { locale, t } = useLanguage();
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-spread]", root).forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                toggleActions: "play none none none",
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <section
      id="arquivo"
      ref={rootRef}
      className="scroll-mt-24 border-t border-border"
    >
      <header className="flex items-end justify-between px-5 py-10 md:px-10 md:py-14 lg:px-14">
        <h2 className="font-serif text-3xl font-light tracking-tight lowercase md:text-5xl">
          {t.galleryTitle}
        </h2>
        <p className="text-[10px] tracking-[0.32em] uppercase text-muted-foreground">
          01 — 06
        </p>
      </header>

      {galleryPhotos.map((photo, index) => (
        <Spread
          key={photo.id}
          photo={photo}
          index={index}
          locale={locale}
        />
      ))}
    </section>
  );
}
