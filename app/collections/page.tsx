import collectionIndex from "../../data/collections.json";
import CollectionsIndexView from "./CollectionsIndexView";
import type { Metadata } from "next";
import { canonical, canonicalPath } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Browse Books, School Supplies & Stationery",
  description: "Browse BOOKSNOW's curated shelves for competitive exam books, school books, novels, gifts, combos and stationery.",
  alternates: { canonical: canonical("/collections") || canonicalPath("/collections") },
};

export default function CollectionsPage() {
  return <CollectionsIndexView collections={collectionIndex.filter((collection) => collection.kind === "directory")} />;
}
