import type { MetadataRoute } from "next";

import { galleryPhotos, photoPath } from "@/lib/photos";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/arquivo"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/sessao"), lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/contato"), lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/info"), lastModified, changeFrequency: "monthly", priority: 0.7 },
    ...galleryPhotos.map((photo) => ({
      url: absoluteUrl(photoPath(photo)),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      images: [absoluteUrl(photo.src)],
    })),
  ];
}
