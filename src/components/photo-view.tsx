"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Rise } from "@/components/rise";
import { useLanguage } from "@/lib/language";
import { catalogLabel, galleryPhotos, photoPath, photoTitle } from "@/lib/photos";
import { whatsappUrl } from "@/lib/site";

export function PhotoView({ index }: { index: number }) {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const count = galleryPhotos.length;
  const photo = galleryPhotos[index];
  const previous = photoPath(galleryPhotos[(index - 1 + count) % count]);
  const next = photoPath(galleryPhotos[(index + 1) % count]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // An open menu keeps the arrow keys to itself.
      if (document.querySelector("[role='dialog']")) return;
      if (event.key === "ArrowLeft") {
        router.push(previous);
      } else if (event.key === "ArrowRight") {
        router.push(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, previous, next]);

  return (
    <article className="photo-view">
      <div className="photo-view-image">
        <span key={photo.id} data-photo>
          <Image
            src={photo.src}
            alt={photo.alt[locale]}
            width={photo.width}
            height={photo.height}
            quality={90}
            priority
            sizes="(min-width: 768px) 50rem, 100vw"
          />
        </span>
      </div>

      <div className="photo-view-text">
        <h1 className="text-sm text-muted-foreground">
          {photo.catalog ? (
            catalogLabel(photo.catalog)
          ) : (
            <span className="sr-only">{photo.alt[locale]}</span>
          )}
        </h1>
        <div>
          <p
            lang="en"
            className="font-serif text-[clamp(1.55rem,3.3vw,3.75rem)] leading-[1.12] font-light italic"
          >
            {photo.haiku.map((text) => (
              <span key={text} className="block text-balance">
                <Rise>{text}</Rise>
              </span>
            ))}
          </p>
          <a
            href={whatsappUrl(t.photoMessage.replace("{photo}", photo.catalog ?? `"${photoTitle(photo)}"`))}
            target="_blank"
            rel="noreferrer"
            data-fade
            className="text-link mt-8 inline-block text-base"
          >
            {t.photoTalk}
            <span className="sr-only"> ({t.opensWhatsapp})</span>
          </a>
        </div>
      </div>

      <nav className="photo-view-nav" aria-label={t.navArchive}>
        <Link href={previous}>
          {t.previous}
        </Link>
        <Link href="/arquivo" className="tabular-nums">
          {index + 1} / {count}
          <span className="sr-only"> {t.seeArchive}</span>
        </Link>
        <Link href={next}>
          {t.next}
        </Link>
      </nav>
    </article>
  );
}
