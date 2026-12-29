"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getImageProps } from "next/image";
import gsap from "gsap";

import { useLanguage } from "@/lib/language";
import { catalogLabel, galleryPhotos, photoPath, photoSlug, type Photo } from "@/lib/photos";
import { isInside } from "@/lib/routes";

import { Film } from "./film";
import type { SceneName, Shot, WallStage } from "./stage";
import styles from "./wall.module.css";

const LIVE_CLASS = "has-wall";
const OFF_ATTRIBUTE = "data-no-wall";
/** Set once the opening has been seen, so it is short for the rest of the visit. */
const SEEN_KEY = "maxdecoyer:opening";

function openingSeen() {
  try {
    const seen = sessionStorage.getItem(SEEN_KEY) !== null;
    sessionStorage.setItem(SEEN_KEY, "1");
    return seen;
  } catch {
    return false;
  }
}

function sceneOf(pathname: string): SceneName {
  if (pathname === "/") return "wall";
  if (pathname === "/sessao") return "film";
  return isInside(pathname, "/arquivo") ? "hidden" : "far";
}

function wallSource(photo: Photo, width: number, quality: number) {
  const height = Math.round((width * photo.height) / photo.width);
  return getImageProps({ src: photo.src, alt: "", width, height, quality }).props.src;
}

/** Raises the words of a page that has just arrived from behind their own line. */
function raiseWords(delay: number) {
  const words = document.querySelectorAll("[data-rise]");
  const rest = document.querySelectorAll("[data-fade]");
  if (words.length) {
    gsap.fromTo(
      words,
      { yPercent: 115 },
      {
        yPercent: 0,
        duration: 0.8,
        delay,
        ease: "power4.out",
        stagger: { amount: Math.min(0.35, words.length * 0.04) },
        clearProps: "transform",
      }
    );
  }
  if (rest.length) {
    gsap.fromTo(
      rest,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.5, delay: delay + 0.2, stagger: 0.04, clearProps: "opacity,visibility" }
    );
  }
}

/** Brings the photographs of a new page out of the dark, each once it has loaded. */
function fadePhotos() {
  document.querySelectorAll<HTMLElement>("[data-photo]").forEach((element) => {
    const image = element.querySelector("img");
    const tween = gsap.fromTo(
      element,
      { opacity: 0 },
      { opacity: 1, duration: 0.7, delay: 0.1, ease: "power1.inOut", clearProps: "opacity", paused: true }
    );
    const play = () => tween.play();
    if (!image || image.complete || image.loading === "lazy") return void play();
    image.addEventListener("load", play, { once: true });
    image.addEventListener("error", play, { once: true });
  });
}

/**
 * The photographs as one 3D wall that lives behind every page. Each route is a
 * state of it: lit and draggable, dim behind words, or dark behind a photograph.
 */
export function Wall() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<WallStage | null>(null);
  const pathRef = useRef(pathname);
  const [live, setLive] = useState(false);
  /** The photograph named at the bottom. It stays there, unseen, while it fades. */
  const [caption, setCaption] = useState<{ photo: number; on: boolean } | null>(null);
  const [explored, setExplored] = useState(false);
  // The name is only seen at full size when the visit begins at the wall.
  const [intro, setIntro] = useState(pathname === "/");
  /** The camera has left the first photograph, and the name leaves with it. */
  const [away, setAway] = useState(false);
  const [shot, setShot] = useState<Shot | null>(null);
  const home = pathname === "/";
  const film = pathname === "/sessao";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.setAttribute(OFF_ATTRIBUTE, "");
      return;
    }

    let cancelled = false;
    let stage: WallStage | undefined;
    const giveUp = () => {
      if (cancelled) return;
      stage?.dispose();
      stage = undefined;
      stageRef.current = null;
      root.classList.remove(LIVE_CLASS);
      root.setAttribute(OFF_ATTRIBUTE, "");
      setLive(false);
      setIntro(false);
    };
    canvas.addEventListener("webglcontextlost", giveUp);

    // Twice the width is what gets fetched: a phone's blocks are smaller.
    const width = window.innerWidth < 768 ? 320 : 414;
    // Asked for now, so the tiny versions travel along with the 3D code.
    const photos = galleryPhotos.map((photo) => {
      const preview = fetch(wallSource(photo, 48, 75)).then((response) => {
        if (!response.ok) throw new Error(`${photo.id}: ${response.status}`);
        return response.blob();
      });
      preview.catch(() => {});
      return {
        src: wallSource(photo, width, 90),
        preview,
        ratio: photo.width / photo.height,
        details: photo.details,
      };
    });

    import("./stage")
      .then(async ({ createWallStage }) => {
        if (cancelled) return;
        stage = createWallStage({
          canvas,
          photos,
          onHover: (photo) =>
            setCaption((last) =>
              photo === null ? last && { ...last, on: false } : { photo, on: true }
            ),
          onOpen: (photo) => router.push(photoPath(galleryPhotos[photo])),
          onDrag: () => setExplored(true),
          onPullBack: () => setAway(true),
          onShot: setShot,
        });
        await stage.ready;
        if (cancelled) return;
        root.classList.add(LIVE_CLASS);
        const scene = sceneOf(pathRef.current);
        if (scene !== "wall") setAway(true);
        stage.start(scene, scene === "wall" && openingSeen());
        stageRef.current = stage;
        setLive(true);
      })
      .catch(giveUp);

    return () => {
      cancelled = true;
      canvas.removeEventListener("webglcontextlost", giveUp);
      stageRef.current = null;
      root.classList.remove(LIVE_CLASS);
      stage?.dispose();
    };
  }, [router]);

  // The page has just changed: the wall must answer before the browser paints.
  useLayoutEffect(() => {
    const before = pathRef.current;
    pathRef.current = pathname;
    if (before === pathname || !stageRef.current) return;
    stageRef.current.show(sceneOf(pathname));
    raiseWords(0.2);
    fadePhotos();
  }, [pathname]);

  // The name leaves the wall for its place in the header.
  useEffect(() => {
    if (!away || !intro) return;
    const title = titleRef.current;
    const brand = document.querySelector(".site-brand span");
    if (!title || !brand || !home) return;
    const from = title.getBoundingClientRect();
    const to = brand.getBoundingClientRect();
    const tween = gsap.to(title, {
      x: to.left - from.left,
      y: to.top + to.height / 2 - (from.top + from.height / 2) * (to.width / from.width) - from.top * (1 - to.width / from.width),
      scale: to.width / from.width,
      duration: 1.3,
      ease: "power4.inOut",
      onComplete: () => setIntro(false),
    });
    return () => {
      tween.kill();
    };
  }, [away, intro, home]);

  // Keyboard: focusing a photograph in the list brings it to the middle.
  useEffect(() => {
    if (!home || !live) return;
    const onFocus = (event: FocusEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLElement>("[data-wall-photo]");
      const photo = link ? galleryPhotos.findIndex((item) => photoSlug(item) === link.dataset.wallPhoto) : -1;
      stageRef.current?.reveal(photo < 0 ? null : photo);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (document.querySelector("[role='dialog']")) return;
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!step) return;
      event.preventDefault();
      stageRef.current?.nudge(step[0], step[1]);
      setExplored(true);
    };
    document.addEventListener("focusin", onFocus);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("keydown", onKey);
    };
  }, [home, live]);

  const photo = caption && (caption.on || explored) ? galleryPhotos[caption.photo] : null;

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className={styles.canvas} data-touch={home || film || undefined} />

      {film && live ? <Film shot={shot} stage={stageRef} /> : null}

      {home ? (
        <div className={styles.overlay}>
          {intro ? (
            <p aria-hidden className={`wall-title ${styles.title}`}>
              <span ref={titleRef}>{t.heroTitle}</span>
            </p>
          ) : null}

          <div className={styles.bar} data-ready={away || undefined}>
            <div aria-hidden className={styles.caption}>
              {photo ? (
                <p key={photo.id} className={styles.haiku} data-off={!caption?.on || undefined}>
                  <span lang="en">{photo.haiku.join(" ")}</span>
                  {photo.catalog ? <small>{catalogLabel(photo.catalog)}</small> : null}
                </p>
              ) : (
                <p className={styles.hint} data-done={explored || undefined}>
                  {t.wallHint}
                </p>
              )}
            </div>
            <Link href="/contato" className={`text-link ${styles.commission}`}>
              {t.commissionLink}
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
