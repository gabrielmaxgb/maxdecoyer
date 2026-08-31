"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useLightbox } from "@/components/lightbox";
import { useLanguage } from "@/lib/language";
import { catalogLabel, galleryPhotos, type Photo } from "@/lib/photos";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

function ArchiveEntry({
  photo,
  locale,
  priority = false,
}: {
  photo: Photo;
  locale: "pt" | "en";
  priority?: boolean;
}) {
  const { t } = useLanguage();
  const { open } = useLightbox();
  const entryRef = useRef<HTMLButtonElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);
  const [active, setActive] = useState(false);

  const number = photo.catalog ? catalogLabel(photo.catalog) : "";
  const alt = photo.alt[locale];
  const cap = photo.width;

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Mobile: soft reveal when the entry is the most visible in view
  useEffect(() => {
    if (canHover) return;
    const el = entryRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(Boolean(entry?.isIntersecting && entry.intersectionRatio > 0.55));
      },
      { threshold: [0.35, 0.55, 0.75] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canHover]);

  useEffect(() => {
    const media = mediaRef.current;
    const grain = grainRef.current;
    if (!media) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = canHover ? false : active;

    if (!canHover) {
      if (reduced) {
        gsap.set(media, { opacity: show ? 0.22 : 0, filter: "none" });
        if (grain) gsap.set(grain, { opacity: 0 });
        return;
      }
      gsap.to(media, {
        opacity: show ? 0.22 : 0,
        filter: show ? "contrast(1.05)" : "contrast(1) brightness(0.4)",
        duration: 0.35,
        ease: "power2.out",
      });
      if (grain) gsap.to(grain, { opacity: show ? 0.12 : 0, duration: 0.35 });
    }
  }, [active, canHover]);

  function reveal(on: boolean) {
    if (!canHover) return;
    const media = mediaRef.current;
    const grain = grainRef.current;
    if (!media) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      gsap.set(media, { opacity: on ? 0.38 : 0, filter: "none" });
      if (grain) gsap.set(grain, { opacity: 0 });
      return;
    }

    if (on) {
      gsap
        .timeline()
        .fromTo(
          media,
          { opacity: 0, filter: "contrast(1.4) brightness(0.55) blur(2px)" },
          {
            opacity: 0.4,
            filter: "contrast(1.05) brightness(0.9) blur(0px)",
            duration: 0.42,
            ease: "power2.out",
          }
        );
      if (grain) {
        gsap.fromTo(
          grain,
          { opacity: 0.35 },
          { opacity: 0.08, duration: 0.45, ease: "power2.out" }
        );
      }
    } else {
      gsap.to(media, {
        opacity: 0,
        filter: "contrast(1.2) brightness(0.5) blur(1px)",
        duration: 0.28,
        ease: "power2.in",
      });
      if (grain) gsap.to(grain, { opacity: 0, duration: 0.25 });
    }
  }

  return (
    <button
      ref={entryRef}
      type="button"
      data-entry
      data-cursor="print"
      onClick={() => open(photo, alt)}
      onMouseEnter={() => reveal(true)}
      onMouseLeave={() => reveal(false)}
      onFocus={() => reveal(true)}
      onBlur={() => reveal(false)}
      aria-label={`${number} — ${t.openImage}`}
      className="group relative isolate block w-full overflow-hidden border-0 border-b border-border/70 bg-transparent px-5 py-14 text-left outline-none md:px-10 md:py-20 lg:px-14"
    >
      <div
        ref={mediaRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0"
      >
        <Image
          src={photo.src}
          alt=""
          width={photo.width}
          height={photo.height}
          priority={priority}
          quality={90}
          sizes={`${Math.min(cap, 900)}px`}
          className="absolute top-1/2 left-1/2 h-auto max-h-none w-auto max-w-none -translate-x-1/2 -translate-y-1/2 object-contain opacity-90"
          style={{ maxWidth: cap }}
        />
        <div className="absolute inset-0 bg-background/55" />
        <div
          ref={grainRef}
          className="archive-entry-grain absolute inset-0 opacity-0 mix-blend-overlay"
        />
      </div>

      <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
        <p className="shrink-0 text-[10px] tracking-[0.18em] text-muted-foreground mix-blend-difference">
          {number}
        </p>
        <p className="font-serif max-w-3xl text-2xl font-light italic leading-[1.2] mix-blend-difference md:text-right md:text-4xl">
          {photo.haiku.map((line, i) => (
            <span key={`${photo.id}-${i}`} className="block">
              {line}
            </span>
          ))}
        </p>
      </div>
    </button>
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
        gsap.utils.toArray<HTMLElement>("[data-entry]", root).forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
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
    <section id="arquivo" ref={rootRef} className="border-t border-border">
      <header className="flex items-end justify-between px-5 py-14 md:px-10 md:py-20 lg:px-14">
        <h2 className="font-serif text-3xl font-light tracking-tight lowercase md:text-5xl">
          {t.galleryTitle}
        </h2>
        <p className="text-[10px] tracking-[0.18em] text-muted-foreground">¥</p>
      </header>

      <div className="border-t border-border">
        {galleryPhotos.map((photo, index) => (
          <ArchiveEntry
            key={photo.id}
            photo={photo}
            locale={locale}
            priority={index === 0}
          />
        ))}
      </div>
    </section>
  );
}
