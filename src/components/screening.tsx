"use client";

import { PhotoGrid } from "@/components/photo-grid";
import { useLanguage } from "@/lib/language";

/** The film itself plays on the wall; without 3D the photographs are here. */
export function Screening() {
  const { t } = useLanguage();

  return (
    <>
      <h1 className="sr-only">{t.navFilm}</h1>
      <div className="screening pt-[calc(var(--header-height)+1rem)]">
        <PhotoGrid />
      </div>
    </>
  );
}
