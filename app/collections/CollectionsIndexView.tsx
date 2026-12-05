"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import collectionIndex from "../../data/collections.json";
import SiteFooter from "../components/SiteFooter";

type CollectionEntry = (typeof collectionIndex)[number];
const alphabet = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];

export default function CollectionsIndexView({ collections }: { collections: CollectionEntry[] }) {
  const [search, setSearch] = useState("");
  const [letter, setLetter] = useState("All");
  const [visibleCount, setVisibleCount] = useState(48);

  const filtered = useMemo(() => collections.filter((collection) => {
    const matchesLetter = letter === "All" || collection.title.toLocaleUpperCase().startsWith(letter);
    const matchesSearch = collection.title.toLowerCase().includes(search.trim().toLowerCase());
    return matchesLetter && matchesSearch;
  }), [collections, letter, search]);

  return (
    <main>
      <div className="announcement"><span className="announcement-spark">✳</span> Books for every next chapter <span className="announcement-divider">·</span> <strong>5% OFF on orders above ₹699</strong></div>
      <header className="site-header collection-header">
        <Link className="brand" href="/"><Image src="/images/logo.png" alt="BooksNow mark" width={56} height={56} priority/><span className="brand-name">BooksNow</span></Link>
        <nav className="main-nav" aria-label="Main navigation"><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/collections/gift-items">Gifting</Link><Link href="/collections/combos">Combos</Link><Link href="/collections/stationery">Stationery</Link></nav>
        <Link className="bag-action" href="/"><span className="bag-label">Shop BooksNow</span><span>↗</span></Link>
      </header>
      <div className="delivery-strip"><span className="delivery-icon">✦</span> Thoughtfully packed <i/><span>Delivery in 2–4 days</span><span className="strip-side">5% OFF above ₹699 <span>✳</span></span></div>

      <section className="collection-index-page">
        <div className="collection-breadcrumb"><Link href="/">Home</Link><span>›</span><span>Collections</span></div>
        <div className="collection-index-heading"><div><div className="eyebrow"><span/> FIND YOUR SHELF</div><h1>Collections</h1><p>Browse {collections.length.toLocaleString("en-IN")} shelves by subject, exam, author, publisher and more.</p></div><label className="collection-search"><span>⌕</span><input value={search} onChange={(event) => { setSearch(event.target.value); setVisibleCount(48); }} placeholder="Search collections" aria-label="Search collections"/></label></div>
        <div className="letter-filter" aria-label="Filter collections by first letter">{alphabet.map((item) => <button key={item} className={letter === item ? "letter-active" : ""} onClick={() => { setLetter(item); setVisibleCount(48); }}>{item}</button>)}</div>
        <p className="collection-count">Showing {Math.min(visibleCount, filtered.length)} of {filtered.length.toLocaleString("en-IN")} collections</p>
        <div className="collection-index-grid">{filtered.slice(0, visibleCount).map((collection) => <Link className="collection-index-card" href={`/collections/${collection.handle}`} key={collection.handle}><div className="collection-index-image">{collection.image ? <Image src={collection.image} alt="" fill sizes="(max-width: 600px) 44vw, 180px"/> : <span>✳</span>}</div><span>{collection.title}</span><small>{collection.count} {collection.count === 1 ? "book" : "books"}</small></Link>)}</div>
        {filtered.length > visibleCount && <div className="collection-more"><button className="button-dark" onClick={() => setVisibleCount((count) => Math.min(count + 48, filtered.length))}>Load more collections <span>↓</span></button></div>}
        {filtered.length === 0 && <div className="collection-empty"><h2>No shelves found</h2><p>Try another title or choose a different letter.</p></div>}
      </section>
      <SiteFooter/>
    </main>
  );
}
