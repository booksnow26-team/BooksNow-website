import { NextRequest, NextResponse } from "next/server";
import productRecords from "../../data/products.json";
import collectionIndex from "../../data/collections.json";
import { blogPosts } from "../../data/blog-posts";
import { indexingAllowed } from "../../lib/seo";

type ProductRecord = (typeof productRecords)[number];
type SitemapUrl = { path: string; lastModified?: string };

function xml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

export function GET(request: NextRequest) {
  const products = productRecords as ProductRecord[];
  const entries: SitemapUrl[] = indexingAllowed ? [
    { path: "/" },
    { path: "/collections" },
    { path: "/contact" },
    { path: "/about-us" },
    { path: "/faqs" },
    ...(blogPosts.length ? [{ path: "/blog" }] : []),
    ...collectionIndex
      .filter((collection) => collection.kind === "directory")
      .map((collection) => ({ path: `/collections/${encodeURIComponent(collection.handle)}` })),
    ...products.map((product) => ({
      path: `/product/${encodeURIComponent(product.handle)}`,
      ...(product.updated_at ? { lastModified: product.updated_at } : {}),
    })),
    ...blogPosts.map((post) => ({ path: `/blog/${encodeURIComponent(post.slug)}`, lastModified: post.dateModified })),
  ] : [];
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.trim() || request.nextUrl.origin;
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(({ path, lastModified }) => `  <url><loc>${xml(new URL(path, origin).toString())}</loc>${lastModified ? `<lastmod>${xml(new Date(lastModified).toISOString())}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>`;
  return new NextResponse(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
