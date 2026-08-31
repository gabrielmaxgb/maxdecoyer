"use client";

import { useLanguage } from "@/lib/language";
import {
  INSTAGRAM_DM_URL,
  INSTAGRAM_HANDLE,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from "@/lib/site";

export function Contact() {
  const { t } = useLanguage();

  return (
    <section
      id="contato"
      className="relative grid min-h-[85dvh] border-t border-border md:grid-cols-12"
    >
      <div className="flex flex-col justify-between px-5 py-16 md:col-span-5 md:px-10 md:py-24 lg:px-14">
        <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground">
          {t.contactKicker}
        </p>
        <div className="mt-20 md:mt-0">
          <h2 className="font-serif text-4xl font-light italic leading-[1.15] md:text-6xl">
            {t.contactTitle}
          </h2>
          <p className="font-serif mt-6 text-xl font-light italic text-muted-foreground md:text-2xl">
            {t.contactLead}
          </p>
          <p className="mt-8 max-w-xs text-[12px] leading-relaxed tracking-[0.04em] text-muted-foreground">
            {t.contactBody}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-end gap-14 px-5 pb-16 md:col-span-6 md:col-start-7 md:px-10 md:py-24 lg:px-14">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="group w-fit"
        >
          <p className="text-[10px] tracking-[0.32em] uppercase text-muted-foreground">
            {t.contactWhatsapp}
          </p>
          <p className="font-serif mt-3 text-3xl font-light tracking-tight transition-opacity group-hover:opacity-50 md:text-4xl">
            {WHATSAPP_DISPLAY}
          </p>
        </a>
        <a
          href={INSTAGRAM_DM_URL}
          target="_blank"
          rel="noreferrer"
          className="group w-fit"
        >
          <p className="text-[10px] tracking-[0.32em] uppercase text-muted-foreground">
            {t.contactDirect}
          </p>
          <p className="font-serif mt-3 text-3xl font-light tracking-tight transition-opacity group-hover:opacity-50 md:text-4xl">
            {INSTAGRAM_HANDLE}
          </p>
        </a>
      </div>
    </section>
  );
}
