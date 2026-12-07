"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import collectionIndex from "../../data/collections.json";
import catalog from "../../data/product-index.json";
import SiteFooter from "../components/SiteFooter";
import DeliveryStrip from "../components/DeliveryStrip";
import { useStore } from "../../lib/store-context";

type Collection = (typeof collectionIndex)[number];
type Product = (typeof catalog)[number];
type Filters = { publishers: string[]; languages: string[]; minimum: string; maximum: string; availability: string; sort: string; search: string };
type ProductDetail = Product & {
  body_html: string;
  product_type: string;
  variants: Array<{ id: number; sku: string; grams?: number; available: boolean }>;
  images: Array<{ id: number; localSrc: string; width: number; height: number }>;
};

const publisherKey = "filter.p.m.custom.publication";
const languageKey = "filter.v.t.shopify.language-version";
const minimumKey = "filter.v.price.gte";
const maximumKey = "filter.v.price.lte";
const availabilityKey = "filter.v.availability";
const sortOptions = [["manual", "Featured"], ["best-selling", "Best selling"], ["title-ascending", "Alphabetically, A–Z"], ["title-descending", "Alphabetically, Z–A"], ["price-ascending", "Price, low to high"], ["price-descending", "Price, high to low"], ["created-descending", "Date, new to old"]];
const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;
const plainText = (html: string) => html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();

function readFilters(query: string): Filters {
  const params = new URLSearchParams(query);
  return {
    publishers: params.getAll(publisherKey),
    languages: params.getAll(languageKey),
    minimum: params.get(minimumKey) || "",
    maximum: params.get(maximumKey) || "",
    availability: params.get(availabilityKey) || "",
    sort: params.get("sort_by") || "manual",
    search: params.get("q") || "",
  };
}

function BookCard({ product, onOpen, onAdd }: { product: Product; onOpen: (product: Product) => void; onAdd: (product: Product) => void }) {
  const discount = product.compareAt > product.price ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  return <article className="collection-book-card">
    <button className="collection-book-image" onClick={() => onOpen(product)} aria-label={`View ${product.title}`}>
      {discount > 0 && <span className="discount-tag">{discount}% off</span>}
      {!product.available && <span className="stock-tag">Sold out</span>}
      <Image src={product.image} alt={product.title} fill sizes="(max-width: 640px) 45vw, (max-width: 1000px) 28vw, 220px"/>
    </button>
    <div className="product-meta"><span>{product.category}</span><span className="meta-dot">·</span><span>{product.publisher}</span></div>
    <h2><Link href={`/product/${product.handle}`}>{product.title}</Link></h2>
    <div className="price-row"><strong>{money(product.price)}</strong>{product.compareAt > product.price && <del>{money(product.compareAt)}</del>}</div>
    <button className="collection-add-button" disabled={!product.available} onClick={() => onAdd(product)}>{product.available ? "Add to bag +" : "Sold out"}</button>
  </article>;
}

export default function CollectionRouteView({ collection, initialSearch }: { collection: Collection; initialSearch: string }) {
  const [filters, setFilters] = useState<Filters>(() => readFilters(initialSearch));
  const [visibleCount, setVisibleCount] = useState(24);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detail, setDetail] = useState<ProductDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const { cartCount, addToCart } = useStore();
  const [notice, setNotice] = useState("");
  const [showAllPublishers, setShowAllPublishers] = useState(false);

  const scopedProducts = useMemo(() => {
    const idSet = new Set(collection.productIds);
    return catalog.filter((product) => idSet.has(product.id));
  }, [collection.productIds]);
  const publishers = useMemo(() => [...new Set(scopedProducts.map((product) => product.publisher).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [scopedProducts]);
  const languages = useMemo(() => [...new Set(scopedProducts.flatMap((product) => product.languages))].sort((a, b) => a.localeCompare(b)), [scopedProducts]);
  const highestPrice = useMemo(() => Math.max(0, ...scopedProducts.map((product) => product.price)), [scopedProducts]);

  useEffect(() => {
    const onPopState = () => setFilters(readFilters(window.location.search));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!selectedProduct) return;
    let current = true;
    setDetail(null);
    setDetailLoading(true);
    setSelectedImage(0);
    fetch(`/data/products/${selectedProduct.id}.json`)
      .then((response) => { if (!response.ok) throw new Error("Could not load product details"); return response.json(); })
      .then((data: ProductDetail) => { if (current) setDetail(data); })
      .catch(() => { if (current) setDetail(null); })
      .finally(() => { if (current) setDetailLoading(false); });
    return () => { current = false; };
  }, [selectedProduct]);

  function updateFilters(patch: Partial<Filters>, replace = false) {
    setFilters((current) => {
      const next = { ...current, ...patch };
      const params = new URLSearchParams();
      const hasAny = next.publishers.length || next.languages.length || next.minimum || next.maximum || next.availability || next.search;
      if (hasAny || next.sort !== "manual") params.set("sort_by", next.sort || "manual");
      next.publishers.forEach((publisher) => params.append(publisherKey, publisher));
      next.languages.forEach((language) => params.append(languageKey, language));
      if (next.minimum) params.set(minimumKey, next.minimum);
      if (next.maximum) params.set(maximumKey, next.maximum);
      if (next.availability) params.set(availabilityKey, next.availability);
      if (next.search) params.set("q", next.search);
      const query = params.toString();
      const address = `${window.location.pathname}${query ? `?${query}` : ""}`;
      if (replace) window.history.replaceState({}, "", address);
      else window.history.pushState({}, "", address);
      setVisibleCount(24);
      return next;
    });
  }

  const filteredProducts = useMemo(() => {
    let products = scopedProducts.filter((product) => {
      const matchesPublisher = !filters.publishers.length || filters.publishers.includes(product.publisher);
      const matchesLanguage = !filters.languages.length || filters.languages.some((language) => product.languages.includes(language));
      const matchesMinimum = !filters.minimum || product.price >= Number(filters.minimum);
      const matchesMaximum = !filters.maximum || product.price <= Number(filters.maximum);
      const matchesAvailability = !filters.availability || (filters.availability === "1" ? product.available : !product.available);
      const haystack = `${product.title} ${product.handle} ${product.productType} ${product.publisher} ${product.tags.join(" ")}`.toLowerCase();
      const matchesSearch = !filters.search || haystack.includes(filters.search.toLowerCase().trim());
      return matchesPublisher && matchesLanguage && matchesMinimum && matchesMaximum && matchesAvailability && matchesSearch;
    });
    products = [...products];
    if (filters.sort === "price-ascending") products.sort((a, b) => a.price - b.price);
    else if (filters.sort === "price-descending") products.sort((a, b) => b.price - a.price);
    else if (filters.sort === "title-ascending") products.sort((a, b) => a.title.localeCompare(b.title));
    else if (filters.sort === "title-descending") products.sort((a, b) => b.title.localeCompare(a.title));
    else if (filters.sort === "created-descending") products.sort((a, b) => b.id.localeCompare(a.id));
    else products.sort((a, b) => Number(b.featured) - Number(a.featured));
    return products;
  }, [scopedProducts, filters]);

  const setFacet = (facet: "publishers" | "languages", value: string, checked: boolean) => {
    const values = filters[facet];
    updateFilters({ [facet]: checked ? [...values, value] : values.filter((item) => item !== value) });
  };

  function openProduct(product: Product) { setSelectedProduct(product); }
  function addToBag(product: Product) { addToCart(product); setNotice(`${product.title} added to your bag`); window.setTimeout(() => setNotice(""), 2500); }
  function clearFilters() { updateFilters({ publishers: [], languages: [], minimum: "", maximum: "", availability: "", search: "", sort: "manual" }); }

  const quickLinks = collection.handle === "mppsc" ? [
    { handle: "mppsc-prelims", title: "MPPSC Prelims Books" },
    { handle: "mppsc-mains", title: "MPPSC Mains Books" },
    { handle: "prelims-combo-set", title: "MPPSC Prelims Book Set" },
    { handle: "mppsc-mains-combo-set", title: "MPPSC Mains Combo Set" },
  ] : [];
  const related = [...quickLinks, ...(collection.relatedCollections || [])].filter((item, index, array) => array.findIndex((candidate) => candidate.handle === item.handle) === index).slice(0, 12);

  return <main>
    <div className="announcement"><span className="announcement-spark">✳</span> Books for every next chapter <span className="announcement-divider">·</span> <strong>5% OFF on orders above ₹699</strong></div>
    <header className="site-header collection-header">
      <Link className="brand" href="/" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link>
      <nav className="main-nav" aria-label="Main navigation"><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/collections/gift-items">Gifting</Link><Link href="/collections/combos">Combos</Link><Link href="/collections/stationery">Stationery</Link></nav>
      <div className="collection-header-actions"><Link href="/wishlist">Saved</Link><Link href="/account">Account</Link><Link className="bag-action" href="/cart"><span className="bag-label">Bag</span><span className="bag-count">{cartCount}</span></Link></div>
    </header>
    <DeliveryStrip/>

    <section className="collection-route-page">
      <div className="collection-breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/collections">Collections</Link><span>›</span><span>{collection.title}</span></div>
      <div className="collection-route-heading"><div><div className="eyebrow"><span/> BOOKSNOW COLLECTION</div><h1>{collection.title}</h1><p>Browse {scopedProducts.length} {scopedProducts.length === 1 ? "book" : "books"} from this shelf. Filter by publisher, language, price or availability.</p></div><label className="collection-search"><span>⌕</span><input value={filters.search} onChange={(event) => updateFilters({ search: event.target.value }, true)} placeholder="Search this collection" aria-label="Search this collection"/></label></div>

      {related.length > 0 && <div className="related-collections"><div className="related-heading"><div><span className="eyebrow"><span/> KEEP EXPLORING</span><h2>Browse a little <em>further.</em></h2></div><Link href="/collections">All collections ↗</Link></div><div className="related-collection-list">{related.map((item) => <Link href={`/collections/${item.handle}`} key={item.handle}>{item.title}<span>↗</span></Link>)}</div></div>}

      <div className="collection-toolbar"><div><span className="eyebrow"><span/> THE BOOKSHELF</span><h2>{filteredProducts.length} {filteredProducts.length === 1 ? "book" : "books"}</h2></div><label className="sort-select">Sort by <select value={filters.sort} onChange={(event) => updateFilters({ sort: event.target.value })}>{sortOptions.map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select><span>⌄</span></label></div>
      <div className="collection-layout">
        <aside className="collection-filters">
          <div className="filter-panel-heading"><b>Filters</b><button onClick={clearFilters}>Clear all</button></div>
          <details open><summary>Publisher</summary><div className="filter-options">{(showAllPublishers ? publishers : publishers.slice(0, 10)).map((publisher) => <label key={publisher}><input type="checkbox" checked={filters.publishers.includes(publisher)} onChange={(event) => setFacet("publishers", publisher, event.target.checked)}/><span>{publisher}</span></label>)}{publishers.length > 10 && <button className="filter-show-more" onClick={() => setShowAllPublishers(!showAllPublishers)}>{showAllPublishers ? "Show less" : "Show more"}</button>}</div></details>
          <details open><summary>Language version</summary><div className="filter-options">{languages.filter((language) => language !== "Other").map((language) => <label key={language}><input type="checkbox" checked={filters.languages.includes(language)} onChange={(event) => setFacet("languages", language, event.target.checked)}/><span>{language}</span></label>)}</div></details>
          <details open><summary>Price</summary><div className="price-filter-fields"><label><span>₹</span><input aria-label="Minimum price" inputMode="numeric" placeholder="0" value={filters.minimum} onChange={(event) => updateFilters({ minimum: event.target.value }, true)}/></label><span>to</span><label><span>₹</span><input aria-label="Maximum price" inputMode="numeric" placeholder={money(highestPrice)} value={filters.maximum} onChange={(event) => updateFilters({ maximum: event.target.value }, true)}/></label></div><small>Highest price is {money(highestPrice)}</small></details>
          <details open><summary>Availability</summary><div className="filter-options">{[["1", "In stock"], ["0", "Out of stock"]].map(([value, title]) => <label key={value}><input type="checkbox" checked={filters.availability === value} onChange={(event) => updateFilters({ availability: event.target.checked ? value : "" })}/><span>{title}</span></label>)}</div></details>
        </aside>

        <div className="collection-results">
          {(filters.publishers.length > 0 || filters.languages.length > 0 || filters.minimum || filters.maximum || filters.availability) && <div className="active-filter-row">{[...filters.publishers, ...filters.languages, filters.minimum ? `From ${money(Number(filters.minimum))}` : "", filters.maximum ? `Up to ${money(Number(filters.maximum))}` : "", filters.availability === "1" ? "In stock" : filters.availability === "0" ? "Out of stock" : ""].filter(Boolean).map((label) => <span key={label}>{label}</span>)}<button onClick={clearFilters}>Clear all</button></div>}
          {filteredProducts.length > 0 ? <div className="collection-books-grid">{filteredProducts.slice(0, visibleCount).map((product) => <BookCard key={product.id} product={product} onOpen={openProduct} onAdd={addToBag}/>)}</div> : <div className="collection-empty"><h2>No books match these filters</h2><p>Try adjusting a filter or browse this whole shelf.</p><button className="button-dark" onClick={clearFilters}>Clear filters <span>↗</span></button></div>}
          {filteredProducts.length > visibleCount && <div className="collection-more"><span>Showing {visibleCount} of {filteredProducts.length} books</span><button className="button-dark" onClick={() => setVisibleCount((count) => Math.min(count + 24, filteredProducts.length))}>Load more books <span>↓</span></button></div>}
        </div>
      </div>
    </section>
    <SiteFooter/>

    {notice && <div className="collection-toast" role="status">✓ {notice}</div>}
    {selectedProduct && <div className="product-modal-backdrop" onClick={() => setSelectedProduct(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={selectedProduct.title} onClick={(event) => event.stopPropagation()}><button className="close-drawer modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close product">×</button><div className="modal-product-gallery"><div className="modal-product-art"><Image src={detail?.images[selectedImage]?.localSrc || selectedProduct.image} alt={selectedProduct.title} fill sizes="(max-width: 700px) 80vw, 360px"/></div>{detail && detail.images.length > 1 && <div className="modal-thumbnails">{detail.images.map((image, index) => <button className={selectedImage === index ? "thumbnail-active" : ""} key={image.id} onClick={() => setSelectedImage(index)} aria-label={`View product image ${index + 1}`}><Image src={image.localSrc} alt="" fill sizes="64px"/></button>)}</div>}</div><div className="modal-product-copy"><div className="eyebrow"><span/> {selectedProduct.category.toUpperCase()} · {selectedProduct.productType.toUpperCase()}</div><h2>{selectedProduct.title}</h2><div className="modal-price"><strong>{money(selectedProduct.price)}</strong>{selectedProduct.compareAt > selectedProduct.price && <del>{money(selectedProduct.compareAt)}</del>}</div>{detailLoading ? <p>Loading product details…</p> : detail ? <><div className="product-facts"><span>SKU <b>{detail.variants[0]?.sku || "—"}</b></span><span>Availability <b>{selectedProduct.available ? "In stock" : "Sold out"}</b></span></div><p className="modal-description">{plainText(detail.body_html)}</p><div className="modal-tag-list">{detail.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></> : <p>Product details are unavailable right now.</p>}<button className="button-dark" disabled={!selectedProduct.available} onClick={() => { addToBag(selectedProduct); setSelectedProduct(null); }}>{selectedProduct.available ? "Add to bag" : "Sold out"} <span>＋</span></button></div></section></div>}
  </main>;
}
