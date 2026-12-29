"use client";

import { useLanguage, type Locale } from "@/lib/language";
import { cn } from "@/lib/utils";

const locales: { code: Locale; label: string; name: string }[] = [
  { code: "pt", label: "PT", name: "Português" },
  { code: "en", label: "EN", name: "English" },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale } = useLanguage();

  return (
    <div className={cn("-mx-2 flex items-center text-[13px]", className)}>
      {locales.map(({ code, label, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={name}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className="flex h-11 min-w-9 items-center justify-center px-2 text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
