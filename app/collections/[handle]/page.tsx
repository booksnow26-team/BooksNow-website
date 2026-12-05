import { notFound } from "next/navigation";
import collectionIndex from "../../../data/collections.json";
import CollectionRouteView from "../CollectionRouteView";

type CollectionEntry = (typeof collectionIndex)[number];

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

  return <CollectionRouteView collection={collection} initialSearch={search.toString()} />;
}
