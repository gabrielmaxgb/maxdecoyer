"use client";

import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className={cn(
        "flex items-center gap-2 font-sans text-[11px] tracking-[0.22em] uppercase",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setLocale("pt")}
        className={cn(
          "transition-opacity",
          locale === "pt" ? "opacity-100" : "opacity-40 hover:opacity-80"
        )}
        aria-pressed={locale === "pt"}
      >
        PT
      </button>
      <span className="opacity-30" aria-hidden>
        /
      </span>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={cn(
          "transition-opacity",
          locale === "en" ? "opacity-100" : "opacity-40 hover:opacity-80"
        )}
        aria-pressed={locale === "en"}
      >
        EN
      </button>
    </div>
  );
}
