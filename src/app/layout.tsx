import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";

import { GrainOverlay } from "@/components/grain-overlay";
import { LightboxProvider } from "@/components/lightbox";
import { SiteCursor } from "@/components/site-cursor";
import { LanguageProvider } from "@/lib/language";
import { cn } from "@/lib/utils";

import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://maxdecoyer.com"),
  title: "maxdecoyer — urban silence",
  description: "B&W haiku. urban silence. Brasília.",
  authors: [{ name: "maxdecoyer" }],
  openGraph: {
    title: "maxdecoyer — urban silence",
    description: "B&W haiku. urban silence. Brasília.",
    type: "website",
    locale: "pt_BR",
    url: "https://maxdecoyer.com",
    siteName: "maxdecoyer",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={cn("dark", outfit.variable, cormorant.variable)}
      suppressHydrationWarning
    >
      <body
        className="min-h-dvh bg-background font-sans text-foreground"
        suppressHydrationWarning
      >
        <LanguageProvider>
          <LightboxProvider>
            <GrainOverlay />
            <SiteCursor />
            {children}
          </LightboxProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
