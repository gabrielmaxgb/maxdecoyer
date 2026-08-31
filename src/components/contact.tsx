"use client";

import { type FormEvent, useState } from "react";

import { useLanguage } from "@/lib/language";
import { CONTACT_EMAIL } from "@/lib/site";

const fieldClass =
  "w-full resize-none border-0 border-b border-border bg-transparent px-0 py-3 font-sans text-sm font-light tracking-wide outline-none placeholder:text-muted-foreground/50 focus:border-foreground";

export function Contact() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = [name, email, "", message].filter(Boolean).join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.contactMailSubject)}&body=${encodeURIComponent(body)}`;
  }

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

      <div className="flex flex-col justify-end px-5 pb-16 md:col-span-6 md:col-start-7 md:px-10 md:py-24 lg:px-14">
        <form onSubmit={onSubmit} className="flex flex-col gap-8">
          <label className="block">
            <span className="sr-only">{t.contactName}</span>
            <input
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder={t.contactName}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t.contactEmail}</span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={t.contactEmail}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t.contactMessage}</span>
            <textarea
              name="message"
              required
              rows={4}
              placeholder={t.contactMessage}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={fieldClass}
            />
          </label>
          <button
            type="submit"
            className="self-start text-[10px] tracking-[0.32em] uppercase opacity-60 transition-opacity hover:opacity-100"
          >
            {t.contactSend}
          </button>
        </form>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="mt-16 w-fit text-[12px] tracking-[0.12em] text-muted-foreground transition-opacity hover:text-foreground"
        >
          {CONTACT_EMAIL}
        </a>
      </div>
    </section>
  );
}
