"use client";

import Image from "next/image";

import { useLightbox } from "@/components/lightbox";
import { useLanguage } from "@/lib/language";
import type { Photo } from "@/lib/photos";
import { cn } from "@/lib/utils";

export function Print({
  photo,
  alt,
  priority = false,
  maxWidth,
  className,
}: {
  photo: Photo;
  alt: string;
  priority?: boolean;
  maxWidth?: number;
  className?: string;
}) {
  const { t } = useLanguage();
  const { open } = useLightbox();
  const cap = Math.min(photo.width, maxWidth ?? photo.width);

  return (
    <button
      type="button"
      data-cursor="print"
      onClick={() => open(photo, alt)}
      aria-label={t.openImage}
      className="block w-full border-0 bg-transparent p-0 text-left outline-none"
    >
      <Image
        src={photo.src}
        alt={alt}
        width={photo.width}
        height={photo.height}
        priority={priority}
        quality={90}
        sizes={`${cap}px`}
        className={cn("h-auto w-full", className)}
        style={{ maxWidth: cap }}
      />
    </button>
  );
}
