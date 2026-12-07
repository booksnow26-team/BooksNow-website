export const siteName = "BOOKSNOW";
export const siteDescription =
  "Explore books, exam preparation, school books, novels and stationery from BOOKSNOW.";
export const indexingAllowed = process.env.VERCEL_ENV !== "preview";

/** Set NEXT_PUBLIC_SITE_URL to the verified production origin (for example, https://shop.example). */
export function getConfiguredSiteUrl(): URL | undefined {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return undefined;

  try {
    const url = new URL(configured);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return new URL(url.origin);
  } catch {
    return undefined;
  }
}

export function canonical(path: string): string | undefined {
  const origin = getConfiguredSiteUrl();
  return origin ? new URL(path, origin).toString() : undefined;
}

export function canonicalPath(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

export function plainText(html: string): string {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function excerpt(value: string, maxLength = 155): string {
  const text = value.trim();
  if (text.length <= maxLength) return text;
  const boundary = text.lastIndexOf(" ", maxLength - 1);
  return `${text.slice(0, boundary > 90 ? boundary : maxLength - 1).trimEnd()}…`;
}
