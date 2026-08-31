"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type Mode = "idle" | "link" | "print" | "type";

function modeFrom(target: EventTarget | null): Mode {
  if (!(target instanceof Element)) return "idle";
  if (target.closest("[data-cursor='print']")) return "print";
  if (target.closest("input, textarea, select, [contenteditable='true']")) {
    return "type";
  }
  if (
    target.closest("a, button, [role='button'], [role='menuitem'], summary, label")
  ) {
    return "link";
  }
  return "idle";
}

export function SiteCursor() {
  const crossRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<Mode>("idle");
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [down, setDown] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(fine.matches);
    sync();
    fine.addEventListener("change", sync);
    return () => fine.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const pos = { x: 0, y: 0 };
    const lagged = { x: 0, y: 0 };
    let shown = false;
    let raf = 0;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = () => {
      const ease = reduced.matches ? 1 : 0.16;
      lagged.x += (pos.x - lagged.x) * ease;
      lagged.y += (pos.y - lagged.y) * ease;

      if (crossRef.current) {
        crossRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      if (frameRef.current) {
        frameRef.current.style.transform = `translate3d(${lagged.x}px, ${lagged.y}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      pos.x = event.clientX;
      pos.y = event.clientY;
      if (!shown) {
        shown = true;
        lagged.x = pos.x;
        lagged.y = pos.y;
        setVisible(true);
      }
      const next = modeFrom(event.target);
      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };

    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => {
      shown = false;
      setVisible(false);
      setDown(false);
    };

    const onOut = (event: MouseEvent) => {
      if (!event.relatedTarget) onLeave();
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("mouseout", onOut);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("mouseout", onOut);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden
      className={cn(
        "site-cursor",
        visible && "is-visible",
        `is-${mode}`,
        down && "is-down"
      )}
    >
      <div ref={crossRef} className="site-cursor-cross">
        <span />
      </div>
      <div ref={frameRef} className="site-cursor-frame">
        <span>
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}
