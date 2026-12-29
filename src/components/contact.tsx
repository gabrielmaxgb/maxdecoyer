"use client";

import { Rise } from "@/components/rise";
import { useLanguage } from "@/lib/language";
import {
  INSTAGRAM_DM_URL,
  INSTAGRAM_HANDLE,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  whatsappUrl,
} from "@/lib/site";

export function Contact() {
  const { t } = useLanguage();

  return (
    <section className="flex min-h-[calc(100svh-6.75rem)] flex-col justify-between gap-8 px-5 pt-[calc(var(--header-height)+1rem)] md:px-10 lg:px-14">
      <p data-fade className="font-serif text-[clamp(1.2rem,6.1vw,1.5rem)] font-light md:text-[2rem]">
        {t.contactTitle}
      </p>

      <h1 className="call">
        <a href={whatsappUrl(t.contactMessage)} target="_blank" rel="noreferrer">
          <Rise>{t.contactCall}</Rise>
          <span className="sr-only"> ({t.opensWhatsapp})</span>
        </a>
      </h1>

      <dl data-fade className="flex flex-col gap-x-14 gap-y-2 text-base md:flex-row md:items-end">
        <div>
          <dt className="text-sm text-muted-foreground">WhatsApp</dt>
          <dd>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center transition-opacity hover:opacity-70"
            >
              {WHATSAPP_DISPLAY}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Instagram</dt>
          <dd>
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center transition-opacity hover:opacity-70"
            >
              {INSTAGRAM_HANDLE}
            </a>
          </dd>
        </div>
        <p className="flex min-h-11 items-center text-muted-foreground md:ml-auto">
          {t.contactPlace}
        </p>
      </dl>
    </section>
  );
}
