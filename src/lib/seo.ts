import type { Metadata, Viewport } from "next";

import { catalogLabel, galleryPhotos, photoPath } from "@/lib/photos";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";

export const siteViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#12110f" },
    { media: "(prefers-color-scheme: light)", color: "#12110f" },
  ],
  colorScheme: "dark",
};

type PageImage = { url: string; width: number; height: number; alt: string };

const shareImage: PageImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "maxdecoyer de perfil, casaco escuro, tomando café",
};

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "photography",
  keywords: [
    "maxdecoyer",
    "fotografia Brasília",
    "fotografia preto e branco",
    "B&W photography",
    "urban silence",
    "B&W haiku",
    "fotógrafo Brasília",
    "black and white photography",
  ],
  alternates: {
    canonical: "/",
    languages: {
      "pt-BR": "/",
      en: "/",
      "x-default": "/",
    },
  },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "pt_BR",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    creator: "@maxdecoyer",
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: {
    "og:locale:alternate": "en_US",
  },
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

/** Metadata of an inner page. Nested fields replace the ones set by the layout. */
export function pageMetadata({
  path,
  title,
  description,
  image = shareImage,
}: {
  path: string;
  title: string;
  description: string;
  image?: PageImage;
}): Metadata {
  const fullTitle = `${title} — ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      locale: "pt_BR",
      alternateLocale: ["en_US"],
      url: path,
      siteName: SITE_NAME,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      creator: "@maxdecoyer",
      images: [image.url],
    },
  };
}

export function buildJsonLd() {
  const personId = absoluteUrl("/#person");
  const websiteId = absoluteUrl("/#website");
  const galleryId = absoluteUrl("/arquivo");

  const images = galleryPhotos.map((photo) => ({
    "@type": "ImageObject",
    contentUrl: absoluteUrl(photo.src),
    url: absoluteUrl(photoPath(photo)),
    name: photo.haiku.join(" "),
    description: photo.alt.en,
    creditText: SITE_NAME,
    creator: { "@id": personId },
    copyrightNotice: SITE_NAME,
    inLanguage: "en",
    ...(photo.catalog ? { identifier: catalogLabel(photo.catalog) } : {}),
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: SITE_TAGLINE,
        description: SITE_DESCRIPTION,
        inLanguage: ["pt-BR", "en"],
        publisher: { "@id": personId },
        copyrightHolder: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: SITE_NAME,
        alternateName: ["Max Decoyer", "gabrielmaxgb"],
        url: SITE_URL,
        image: absoluteUrl("/opengraph-image.png"),
        jobTitle: "Photographer",
        description: SITE_DESCRIPTION,
        nationality: "Brazilian",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Brasília",
          addressRegion: "DF",
          addressCountry: "BR",
        },
        sameAs: [
          "https://www.instagram.com/maxdecoyer/",
          "https://www.instagram.com/gabrielmaxgb/",
        ],
        knowsAbout: [
          "Black and white photography",
          "Brasília",
        ],
      },
      {
        "@type": "ImageGallery",
        "@id": galleryId,
        name: `${SITE_NAME} archive`,
        description: "B&W haiku — urban silence photography archive",
        url: galleryId,
        isPartOf: { "@id": websiteId },
        creator: { "@id": personId },
        image: images,
        numberOfItems: images.length,
      },
      ...images,
    ],
  };
}
