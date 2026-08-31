import Image from "next/image";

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
  const cap = Math.min(photo.width, maxWidth ?? photo.width);

  return (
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
  );
}
