import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getConfiguredSiteUrl } from "../lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const configuredUrl = getConfiguredSiteUrl();
  const requestHeaders = configuredUrl ? undefined : await headers();
  const forwardedHost = requestHeaders?.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || requestHeaders?.get("host");
  const protocol = requestHeaders?.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const origin = configuredUrl?.origin || (host ? `${protocol}://${host}` : undefined);

  return {
    rules: { userAgent: "*", allow: "/" },
    ...(origin ? { sitemap: new URL("/sitemap.xml", origin).toString() } : {}),
  };
}
