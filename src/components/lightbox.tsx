"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import gsap from "gsap";
import { X } from "lucide-react";

import { useLanguage } from "@/lib/language";
import type { Photo } from "@/lib/photos";

type LightboxItem = {
  photo: Photo;
  alt: string;
};

type LightboxContextValue = {
  open: (photo: Photo, alt: string) => void;
};

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function useLightbox() {
  const context = useContext(LightboxContext);
  if (!context) {
    throw new Error("useLightbox must be used within LightboxProvider");
  }
  return context;
}

function Viewer({
  item,
  onClose,
}: {
  item: LightboxItem;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const closeRef = useRef<HTMLButtonElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const closingRef = useRef(false);
  const { photo, alt } = item;

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const figure = figureRef.current;
    const backdrop = backdropRef.current;

    if (reduced || !figure || !backdrop) {
      onClose();
      return;
    }

    gsap
      .timeline({ onComplete: onClose })
      .to(figure, { opacity: 0, scale: 0.96, duration: 0.28, ease: "power2.in" }, 0)
      .to(backdrop, { opacity: 0, duration: 0.28, ease: "power2.in" }, 0);
  }, [onClose]);

  useEffect(() => {
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const figure = figureRef.current;
    const backdrop = backdropRef.current;

    if (figure && backdrop) {
      if (reduced) {
        gsap.set([figure, backdrop], { opacity: 1, scale: 1 });
      } else {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: "power2.out" }
        );
        gsap.fromTo(
          figure,
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out" }
        );
      }
    }

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [requestClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-[90] flex items-center justify-center"
    >
      <div
        ref={backdropRef}
        aria-hidden
        className="absolute inset-0 bg-background/90 opacity-0"
        onClick={requestClose}
      />
      <figure
        ref={figureRef}
        className="relative z-10 opacity-0"
        style={{
          width: `min(96vw, calc(96dvh * ${photo.width / photo.height}))`,
          height: `min(96dvh, calc(96vw * ${photo.height / photo.width}))`,
        }}
      >
        <Image
          src={photo.src}
          alt={alt}
          fill
          quality={90}
          sizes="96vw"
          priority
          className="border-0 object-contain"
        />
        <button
          ref={closeRef}
          type="button"
          onClick={requestClose}
          aria-label={t.closeImage}
          className="absolute top-3 right-3 z-10 text-foreground mix-blend-difference outline-none"
        >
          <X className="size-7" strokeWidth={1.15} />
        </button>
      </figure>
    </div>,
    document.body
  );
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<LightboxItem | null>(null);
  const open = useCallback((photo: Photo, alt: string) => {
    setItem({ photo, alt });
  }, []);
  const close = useCallback(() => setItem(null), []);

  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      {item ? <Viewer item={item} onClose={close} /> : null}
    </LightboxContext.Provider>
  );
}
