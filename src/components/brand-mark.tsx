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

/** Name only: mark.png lost most of its pixels and cannot be seen on black. */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-serif text-xl font-light tracking-[0.18em] lowercase md:text-[1.35rem]",
        className
      )}
    >
      {SITE_NAME}
    </span>
  );
}
