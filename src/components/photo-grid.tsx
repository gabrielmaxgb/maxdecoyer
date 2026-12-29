"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/lib/language";
import { catalogLabel, galleryPhotos, photoPath, photoSlug, photoTitle } from "@/lib/photos";

/** Every photograph, whole. With `fades`, they come in from the dark. */
export function PhotoGrid({ fades = false }: { fades?: boolean }) {
  const { locale } = useLanguage();

  return (
    <ul className="archive">
      {galleryPhotos.map((photo, i) => (
        <li
          key={photo.id}
          style={{ "--ratio": photo.width / photo.height } as CSSProperties}
        >
          <Link
            href={photoPath(photo)}
            data-cursor="print"
            data-wall-photo={photoSlug(photo)}
            className="block"
          >
            <span className="block" data-photo={fades || undefined}>
              <Image
                src={photo.src}
                alt={photo.alt[locale]}
                width={photo.width}
                height={photo.height}
                quality={90}
                priority={fades && i < 3}
                // Two by two on a phone: an odd one out closes the page at full width.
                sizes={`(min-width: 768px) 36vw, ${
                  i % 2 === 0 && i === galleryPhotos.length - 1 ? 100 : 54
                }vw`}
                className="h-auto w-full"
              />
            </span>
            <span
              data-fade
              className="flex flex-col gap-x-4 px-2 pt-2 pb-6 md:px-3 md:pt-3 md:pb-10 lg:flex-row lg:items-baseline lg:justify-between"
            >
              <span
                lang="en"
                className="font-serif text-lg leading-tight font-light italic md:text-2xl"
              >
                {photoTitle(photo)}
              </span>
              {photo.catalog ? (
                <span className="text-[13px] whitespace-nowrap text-muted-foreground">
                  {catalogLabel(photo.catalog)}
                </span>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
