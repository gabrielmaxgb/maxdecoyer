"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";

import { useLanguage } from "@/lib/language";
import { catalogLabel, galleryPhotos, photoPath } from "@/lib/photos";

import type { Shot, WallStage } from "./stage";
import styles from "./film.module.css";

/** Quiet time before everything but the photograph leaves the screen. */
const QUIET = 2200;

/** Words and controls over the film that plays on the wall. */
export function Film({ shot, stage }: { shot: Shot | null; stage: RefObject<WallStage | null> }) {
  const { t } = useLanguage();
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const over = shot === "end";

  function pause(next: boolean) {
    pausedRef.current = next;
    setPaused(next);
    stage.current?.pause(next);
  }

  function step(by: number) {
    pausedRef.current = false;
    setPaused(false);
    stage.current?.step(by);
  }

  // Like a cinema: a while after the last movement only the photograph is left.
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const wake = () => {
      delete root.dataset.quiet;
      clearTimeout(timer);
      if (!over && !paused) {
        timer = window.setTimeout(() => {
          // Whoever is on the keyboard keeps seeing where they are.
          if (!document.querySelector("header :focus-visible, [data-film] :focus-visible")) {
            root.dataset.quiet = "";
          }
        }, QUIET);
      }
    };
    wake();
    const events = ["pointermove", "pointerdown", "keydown", "focusin"] as const;
    events.forEach((name) => window.addEventListener(name, wake, { passive: true }));
    return () => {
      clearTimeout(timer);
      delete root.dataset.quiet;
      events.forEach((name) => window.removeEventListener(name, wake));
    };
  }, [over, paused]);

  // A click on the wall also moves on, and the film is then no longer paused.
  const index = shot && shot !== "end" ? shot.photo : null;
  const [seen, setSeen] = useState(index);
  if (index !== seen) {
    setSeen(index);
    if (paused) setPaused(false);
  }
  useEffect(() => {
    pausedRef.current = false;
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector("[role='dialog']")) return;
      if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
      else if (event.key === " " && !(event.target as Element).closest("a, button")) {
        event.preventDefault();
        pause(!pausedRef.current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!shot) return null;

  if (shot === "end") {
    return (
      <div className={styles.end} data-film>
        <Link href="/contato">{t.contactCall}</Link>
        <button type="button" onClick={() => stage.current?.replay()}>
          {t.filmAgain}
        </button>
      </div>
    );
  }

  const photo = galleryPhotos[shot.photo];
  return (
    <div className={styles.film} data-film>
      <p key={photo.id} lang="en" className={styles.words} data-on={shot.words || undefined}>
        {photo.haiku.join(" ")}
      </p>
      <div className={styles.controls}>
        <button type="button" onClick={() => step(-1)} disabled={shot.photo === 0}>
          {t.previous}
        </button>
        <button type="button" onClick={() => pause(!paused)}>
          {paused ? t.filmPlay : t.filmPause}
        </button>
        <button type="button" onClick={() => step(1)}>
          {t.next}
        </button>
        <Link href={photoPath(photo)}>
          {photo.catalog ? catalogLabel(photo.catalog) : `${shot.photo + 1} / ${galleryPhotos.length}`}
        </Link>
      </div>
    </div>
  );
}
