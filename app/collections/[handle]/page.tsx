import { notFound } from "next/navigation";
import type { Metadata } from "next";
import collectionIndex from "../../../data/collections.json";
import CollectionRouteView from "../CollectionRouteView";
import { canonical, canonicalPath, excerpt, getConfiguredSiteUrl, indexingAllowed, siteName } from "../../../lib/seo";

type CollectionEntry = (typeof collectionIndex)[number];

const curatedHandles = new Set(collectionIndex.filter((entry) => entry.kind === "directory").map((entry) => entry.handle));

export function generateStaticParams() {
  return collectionIndex.filter((entry) => entry.kind === "directory").map(({ handle }) => ({ handle }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const [{ handle }, query] = await Promise.all([params, searchParams]);
  const collection = collectionIndex.find((entry) => entry.handle === handle);
  if (!collection) return { title: "Collection not found", robots: { index: false, follow: true } };

  const hasQuery = Object.keys(query).length > 0;
  const indexable = curatedHandles.has(handle) && !hasQuery;
  const description = excerpt(`Browse ${collection.count} ${collection.category?.toLowerCase() || "book and stationery"} products in the ${collection.title} collection at ${siteName}.`);
  const url = canonical(`/collections/${handle}`);
  const hasSiteUrl = Boolean(getConfiguredSiteUrl());
  const ogImage = collection.image || undefined;
  return {
    title: `Buy ${collection.title} Online`,
    description,
    alternates: { canonical: url || canonicalPath(`/collections/${handle}`) },
    robots: { index: indexable && indexingAllowed, follow: true },
    openGraph: { type: "website", title: `${collection.title} | ${siteName}`, description, ...(url ? { url } : {}), ...(hasSiteUrl && ogImage ? { images: [{ url: ogImage, alt: collection.title }] } : {}) },
    twitter: { card: "summary_large_image", title: `${collection.title} | ${siteName}`, description, ...(hasSiteUrl && ogImage ? { images: [ogImage] } : {}) },
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ handle }, query] = await Promise.all([params, searchParams]);
  const collection = collectionIndex.find((entry) => entry.handle === handle) as CollectionEntry | undefined;
  if (!collection) notFound();

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) value.forEach((item) => search.append(key, item));
    else if (value !== undefined) search.set(key, value);
  }

  const base = canonical("/");
  const indexUrl = canonical("/collections");
  const collectionUrl = canonical(`/collections/${handle}`);
  const breadcrumb = curatedHandles.has(handle) && base && indexUrl && collectionUrl ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: base },
      { "@type": "ListItem", position: 2, name: "Collections", item: indexUrl },
      { "@type": "ListItem", position: 3, name: collection.title, item: collectionUrl },
    ],
  } : undefined;

  return <>
    {breadcrumb && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />}
    <CollectionRouteView collection={collection} initialSearch={search.toString()} />
  </>;
}
