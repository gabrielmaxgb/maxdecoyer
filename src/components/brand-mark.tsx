import Image from "next/image";

import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/brand/mark.png"
      alt=""
      width={512}
      height={512}
      priority={priority}
      className={cn("size-8 shrink-0", className)}
    />
  );
}

export function BrandLockup({
  className,
  nameClassName,
  priority = false,
}: {
  className?: string;
  nameClassName?: string;
  priority?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark priority={priority} />
      <span
        className={cn(
          "font-serif text-xl font-light tracking-[0.18em] lowercase md:text-[1.35rem]",
          nameClassName
        )}
      >
        {SITE_NAME}
      </span>
    </span>
  );
}
