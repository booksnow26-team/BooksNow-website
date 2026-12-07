import type { Metadata } from "next";
import { canonical, canonicalPath, getConfiguredSiteUrl, indexingAllowed, siteDescription } from "../lib/seo";
import { StoreProvider } from "../lib/store-context";
import "./globals.css";
import "./figma-theme.css";

const siteUrl = getConfiguredSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Online Books & Stationery Store in Rewari | BOOKSNOW",
    template: "%s | BOOKSNOW",
  },
  description: siteDescription,
  alternates: { canonical: canonical("/") || canonicalPath("/") },
  openGraph: {
    type: "website",
    siteName: "BOOKSNOW",
    title: "Online Books & Stationery Store in Rewari | BOOKSNOW",
    description: siteDescription,
    locale: "en_IN",
    ...(siteUrl ? { url: siteUrl.toString() } : {}),
    ...(siteUrl ? { images: [{ url: "/images/logo.png", width: 146, height: 82, alt: "BOOKSNOW" }] } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Books & Stationery Store in Rewari | BOOKSNOW",
    description: siteDescription,
    ...(siteUrl ? { images: ["/images/logo.png"] } : {}),
  },
  robots: { index: indexingAllowed, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {siteUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "BOOKSNOW",
                url: siteUrl.toString(),
                logo: new URL("/images/logo.png", siteUrl).toString(),
                email: "BooksNow26@gmail.com",
                telephone: "+91-9499-237750",
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
