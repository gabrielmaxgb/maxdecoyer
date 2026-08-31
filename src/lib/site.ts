export const SITE_URL = "https://maxdecoyer.com";
export const SITE_NAME = "maxdecoyer";
export const SITE_TAGLINE = "urban silence";
export const SITE_DESCRIPTION =
  "Fotografia em preto e branco em Brasília. B&W haiku, silêncio urbano, retrato e editorial por maxdecoyer.";
export const SITE_DESCRIPTION_EN =
  "Black and white photography in Brasília. B&W haiku, urban silence, portrait and editorial by maxdecoyer.";

export const INSTAGRAM_URL = "https://www.instagram.com/maxdecoyer/";
export const INSTAGRAM_HANDLE = "@maxdecoyer";
export const INSTAGRAM_DM_URL = "https://ig.me/m/maxdecoyer";
export const GABRIEL_URL = "https://www.instagram.com/gabrielmaxgb/";
export const GABRIEL_HANDLE = "@gabrielmaxgb";
export const WHATSAPP_URL = "https://wa.me/5561992796047";
export const WHATSAPP_DISPLAY = "+55 61 99279-6047";

export function absoluteUrl(path = "/") {
  if (path.startsWith("http")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}
