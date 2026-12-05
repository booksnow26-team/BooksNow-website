import collectionIndex from "../../data/collections.json";
import CollectionsIndexView from "./CollectionsIndexView";

export default function CollectionsPage() {
  return <CollectionsIndexView collections={collectionIndex} />;
}
