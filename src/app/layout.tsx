import { Cormorant_Garamond, Outfit } from "next/font/google";

import { GrainOverlay } from "@/components/grain-overlay";
import { LightboxProvider } from "@/components/lightbox";
import { SiteCursor } from "@/components/site-cursor";
import { SiteHeader } from "@/components/site-header";
import { Wall } from "@/components/wall";
import { LanguageProvider } from "@/lib/language";
import { siteMetadata, siteViewport } from "@/lib/seo";
import { cn } from "@/lib/utils";

import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata = siteMetadata;
export const viewport = siteViewport;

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
            <SiteHeader />
            {children}
            <Wall />
          </LightboxProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
