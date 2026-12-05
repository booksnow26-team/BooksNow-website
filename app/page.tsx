"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import catalog from "../data/product-index.json";
import SiteFooter from "./components/SiteFooter";

type Product = (typeof catalog)[number];
type ProductDetail = Product & {
  body_html: string;
  product_type: string;
  variants: Array<{ id: number; sku: string; title: string; price: string; available: boolean; grams?: number; inventory_quantity?: number | null }>;
  images: Array<{ id: number; localSrc: string; src: string; width: number; height: number; position: number }>;
};
type Category = "All books" | "Exams" | "School" | "Novels" | "Gifting" | "Combos" | "Stationery";
const categories: Category[] = ["All books", "Exams", "School", "Novels", "Gifting", "Combos", "Stationery"];
const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;
const plainDescription = (html: string) => html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();

function SearchIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>; }
function BagIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>; }
function HeartIcon({ filled = false }: { filled?: boolean }) { return <svg viewBox="0 0 24 24" aria-hidden="true" className={filled ? "is-filled" : ""}><path d="M20.3 5.8a5 5 0 0 0-7.1 0L12 7l-1.2-1.2a5 5 0 0 0-7.1 7.1l1.2 1.2L12 21l7.1-6.9 1.2-1.2a5 5 0 0 0 0-7.1Z"/></svg>; }
function ArrowIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>; }
function CloseIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>; }

function ProductCard({ product, onAdd, liked, onLike, onView }: { product: Product; onAdd: (product: Product) => void; liked: boolean; onLike: (id: string) => void; onView: (product: Product) => void }) {
  const discount = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  return (
    <article className="product-card">
      <div className="product-art">
        {discount > 0 && <span className="discount-tag">{discount}% off</span>}
        {!product.available && <span className="stock-tag">Sold out</span>}
        <button className={`heart-button ${liked ? "liked" : ""}`} aria-label={liked ? "Remove from favourites" : "Add to favourites"} onClick={() => onLike(product.id)}><HeartIcon filled={liked} /></button>
        <a className="cover-link" href={`#book-${product.id}`} aria-label={`View ${product.title}`} onClick={(event) => { event.preventDefault(); onView(product); }}>
          <Image src={product.image} alt={product.title} fill sizes="(max-width: 640px) 44vw, (max-width: 1000px) 30vw, 210px" />
        </a>
        <button className="quick-add" disabled={!product.available} onClick={() => onAdd(product)}>{product.available ? <><span>+</span> Quick add</> : "Sold out"}</button>
      </div>
      <div className="product-meta"><span>{product.category}</span><span className="meta-dot">·</span><span>{product.author}</span></div>
      <h3>{product.title}</h3>
      <div className="price-row"><strong>{money(product.price)}</strong>{product.compareAt > product.price && <del>{money(product.compareAt)}</del>}</div>
    </article>
  );
}

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All books");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState<Record<string, { product: Product; quantity: number }>>({});
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productDetail, setProductDetail] = useState<ProductDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [visibleCount, setVisibleCount] = useState(8);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newsletterJoined, setNewsletterJoined] = useState(false);
  const [checkoutNote, setCheckoutNote] = useState(false);
  const cartCount = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Object.values(cart).reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const filtered = useMemo(() => {
    let list = catalog.filter((product) => {
      const matchesCategory = activeCategory === "All books" || product.category === activeCategory;
      const matchesSearch = `${product.title} ${product.handle} ${product.author} ${product.category} ${product.productType} ${product.tags.join(" ")}`.toLowerCase().includes(search.toLowerCase().trim());
      return matchesCategory && matchesSearch && (!showFavorites || favorites.has(product.id));
    });
    list = [...list];
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    if (sort === "featured") list.sort((a, b) => Number(b.featured) - Number(a.featured));
    return list;
  }, [activeCategory, search, sort, showFavorites, favorites]);

  function addToCart(product: Product) {
    setCart((current) => ({ ...current, [product.id]: { product, quantity: (current[product.id]?.quantity ?? 0) + 1 } }));
    setCartOpen(true);
  }
  function changeQuantity(id: string, delta: number) {
    setCart((current) => {
      const line = current[id];
      if (!line) return current;
      if (line.quantity + delta <= 0) { const next = { ...current }; delete next[id]; return next; }
      return { ...current, [id]: { ...line, quantity: line.quantity + delta } };
    });
  }
  function toggleFavorite(id: string) {
    setFavorites((current) => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
  function showCategory(category: Category) {
    setActiveCategory(category);
    setShowFavorites(false);
    setSearch("");
    setVisibleCount(8);
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
    setMobileMenu(false);
  }
  async function openProduct(product: Product) {
    setSelectedProduct(product);
    setProductDetail(null);
    setDetailLoading(true);
    setSelectedImage(0);
    try {
      const response = await fetch(`/data/products/${product.id}.json`);
      if (!response.ok) throw new Error("Product details unavailable");
      setProductDetail(await response.json() as ProductDetail);
    } catch {
      setProductDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <main>
      <div className="announcement"><span className="announcement-spark">✳</span> A little something for your next big thing <span className="announcement-divider">·</span> <strong>5% OFF on orders above ₹699</strong> <span className="announcement-arrow">↗</span></div>
      <header className="site-header">
        <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation"><span/><span/><span/></button>
        <a className="brand" href="#top" aria-label="BooksNow home"><Image src="/images/logo.png" alt="BooksNow mark" width={56} height={56} priority /><span className="brand-name">BooksNow</span></a>
        <nav className={`main-nav ${mobileMenu ? "nav-open" : ""}`} aria-label="Main navigation">
          {(["Exams", "School", "Novels", "Gifting", "Combos", "Stationery"] as const).map((label) => <button key={label} onClick={() => { const handle = { Exams: "competitive-exam-books", School: "school-books", Novels: "novel", Gifting: "gift-items", Combos: "combos", Stationery: "stationery" }[label]; window.location.assign(`/collections/${handle}`); }}>{label}{label === "Exams" && <span className="nav-chevron">⌄</span>}</button>)}
        </nav>
        <div className="header-actions">
          <label className="header-search"><SearchIcon/><input aria-label="Search books" placeholder="Find your next read" value={search} onChange={(event) => { setSearch(event.target.value); setVisibleCount(8); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }}/><kbd>⌘ K</kbd></label>
          <button className={`icon-action favourites-action ${showFavorites ? "favorite-active" : ""}`} aria-label={`Favourites, ${favorites.size} saved`} onClick={() => { setActiveCategory("All books"); setSearch(""); setShowFavorites(!showFavorites); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }}><HeartIcon filled={showFavorites}/></button>
          <button className="bag-action" aria-label={`Open bag, ${cartCount} items`} onClick={() => setCartOpen(true)}><BagIcon/><span className="bag-label">Bag</span><span className="bag-count">{cartCount}</span></button>
        </div>
      </header>
      <div className="delivery-strip"><span className="delivery-icon">✦</span> Thoughtfully packed <i/> <span>From Indore, with love</span><i/> <span>Delivery in 2–4 days</span><span className="strip-side">5% OFF above ₹699 <span>✳</span></span></div>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span/> THE GOOD STUFF STARTS HERE</div>
          <h1>Big plans.<br/>Better <em>books.</em></h1>
          <p>From the first page to the final answer, find the books that help you get where you’re going.</p>
          <div className="hero-ctas"><button className="button-dark" onClick={() => showCategory("Exams")}>Explore exam books <ArrowIcon/></button><button className="text-link" onClick={() => showCategory("All books")}>Take a look around <span>↗</span></button></div>
          <div className="hero-note"><div className="avatar-stack"><span>📚</span><span>✍️</span><span>🌱</span></div><span>Loved by readers &amp; learners<br/><strong>all across India</strong></span><span className="rating-stars">★★★★★</span></div>
          <span className="scribble scribble-one">✳</span><span className="scribble scribble-two">↗</span>
        </div>
        <div className="hero-visual">
          <div className="hero-sticker">GOOD<br/>BOOKS,<br/><i>good days.</i></div>
          <Image src="/images/feature/mppsc-books.webp" alt="A collection of colorful MPPSC exam preparation books" fill priority sizes="(max-width: 800px) 100vw, 55vw" />
          <div className="hero-image-caption"><span className="caption-dot"/> THE NEXT CHAPTER IS YOURS</div>
          <span className="hero-sunburst">✳</span>
        </div>
        <div className="hero-index"><span>01</span><span/> 03</div>
      </section>

      <section className="benefits-row" aria-label="Store benefits">
        <div><span className="benefit-icon">↗</span><span><b>Books that get you</b><small>Picked for real goals</small></span></div><div><span className="benefit-icon">✳</span><span><b>A little extra joy</b><small>Free gift on ₹999+</small></span></div><div><span className="benefit-icon">♡</span><span><b>Right to your door</b><small>Fast, careful delivery</small></span></div><div><span className="benefit-icon">☻</span><span><b>Here to help</b><small>Real people, always</small></span></div>
      </section>

      <section className="category-section section-wrap" id="categories">
        <div className="section-heading"><div><div className="eyebrow"><span/> A SHELF FOR EVERY STORY</div><h2>What are you <em>into?</em></h2></div><button className="round-arrow" aria-label="Browse all collections" onClick={() => showCategory("All books")}><ArrowIcon/></button></div>
        <div className="category-grid">
          <button className="category-tile tile-exams" onClick={() => showCategory("Exams")}><Image src="/images/feature/mppsc-books.webp" alt="MPPSC exam preparation book set" fill sizes="(max-width: 700px) 50vw, 28vw"/><span className="tile-number">01 / THE FOCUS</span><span className="tile-caption"><b>Exam prep</b><small>Make your next move count <span>↗</span></small></span></button>
          <button className="category-tile tile-novels" onClick={() => showCategory("Novels")}><Image src="/images/feature/hindi-novels.webp" alt="A collection of Hindi novels" fill sizes="(max-width: 700px) 50vw, 18vw"/><span className="tile-number">02 / THE ESCAPE</span><span className="tile-caption"><b>Novels &amp; more</b><small>Get beautifully lost <span>↗</span></small></span></button>
          <button className="category-tile tile-school" onClick={() => showCategory("School")}><div className="school-art"><span>ABC</span><span>123</span><span>✳</span></div><span className="tile-number">03 / THE START</span><span className="tile-caption"><b>School books</b><small>Curiosity looks good on you <span>↗</span></small></span></button>
          <button className="category-tile tile-stationery" onClick={() => showCategory("Stationery")}><Image src="/images/feature/art-supplies.webp" alt="Colorful art and stationery supplies" fill sizes="(max-width: 700px) 50vw, 18vw"/><span className="tile-number">04 / THE SIDE QUEST</span><span className="tile-caption"><b>Stationery</b><small>Make a little mess <span>↗</span></small></span></button>
        </div>
      </section>

      <section className="collection-section" id="collection">
        <div className="section-wrap">
          <div className="section-heading collection-heading"><div><div className="eyebrow"><span/> {showFavorites ? "BOOKS YOU'VE SAVED" : "A FEW FAVOURITES, JUST FOR YOU"}</div><h2>{showFavorites ? <>Your <em>favourites.</em></> : <>The good <em>reads.</em></>}</h2></div><button className="outline-link" onClick={() => showCategory("All books")}>See everything <ArrowIcon/></button></div>
          <div className="filter-row"><div className="filter-tabs" role="tablist" aria-label="Filter by category">{categories.map((category) => <button role="tab" aria-selected={activeCategory === category} className={activeCategory === category ? "filter-active" : ""} key={category} onClick={() => { setActiveCategory(category); setVisibleCount(8); }}>{category}</button>)}</div><label className="sort-select">Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Our picks</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><span>⌄</span></label></div>
          {search && <div className="results-note">Showing results for <strong>“{search}”</strong><button onClick={() => setSearch("")}>Clear <CloseIcon/></button></div>}
          {filtered.length ? <div className="products-grid">{filtered.slice(0, visibleCount).map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} liked={favorites.has(product.id)} onLike={toggleFavorite} onView={openProduct}/>)}</div> : <div className="empty-results"><span>◌</span><h3>{showFavorites ? "No saved books yet" : "No books on this shelf yet"}</h3><p>{showFavorites ? "Tap the little heart on a book to save it here." : "Try another search or browse all of our shelves."}</p><button className="button-dark" onClick={() => { setSearch(""); setShowFavorites(false); setActiveCategory("All books"); setVisibleCount(8); }}>Browse all books <ArrowIcon/></button></div>}
          {filtered.length > visibleCount && <div className="collection-bottom"><span>Showing {visibleCount} of {filtered.length} books</span><button className="outline-link" onClick={() => setVisibleCount((count) => Math.min(count + 12, filtered.length))}>Load more books <ArrowIcon/></button></div>}
        </div>
      </section>

      <section className="editorial-section section-wrap">
        <div className="editorial-image"><Image src="/images/feature/self-help.webp" alt="A collection of self-improvement books" fill sizes="(max-width: 700px) 100vw, 50vw"/><span className="editorial-stamp">READ<br/>A LITTLE<br/><i>grow a lot</i></span></div>
        <div className="editorial-copy"><div className="eyebrow"><span/> NOT A RACE. YOUR PACE.</div><h2>One page can<br/>change your <em>day.</em></h2><p>A book for the big exam. A story for the long ride home. A notebook full of plans you’re finally ready to make. Whatever your next step looks like, there’s something here for it.</p><button className="button-dark" onClick={() => showCategory("All books")}>Find your something <ArrowIcon/></button><span className="editorial-doodle">✳</span></div>
      </section>

      <section className="quote-section"><span className="quote-mark">“</span><blockquote>Books open doors. You bring the <em>brilliant ideas.</em></blockquote><div className="quote-caption"><span/> A NOTE FROM THE BOOKSNOW SHELF</div></section>

      <section className="newsletter-section"><div className="newsletter-star">✳</div><div className="newsletter-copy"><div className="eyebrow"><span/> LETTERS FROM THE BOOKSHELF</div><h2>Something good,<br/>every now &amp; <em>then.</em></h2><p>New arrivals, little surprises &amp; first dibs on the good stuff. No noise, just notes.</p></div><form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); setNewsletterJoined(true); }}><label htmlFor="email">{newsletterJoined ? "YOU'RE ON THE LIST" : "YOUR EMAIL ADDRESS"}</label><div><input type="email" id="email" placeholder={newsletterJoined ? "Thanks for joining us!" : "you@example.com"} required disabled={newsletterJoined}/><button aria-label="Subscribe" disabled={newsletterJoined}><ArrowIcon/></button></div><small>{newsletterJoined ? "Look out for a little note from our bookshelves." : "By subscribing, you agree to receive the occasional lovely email."}</small></form></section>

      <SiteFooter/>

      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><div><span className="eyebrow"><span/> YOUR LITTLE STACK</span><h2>Your bag <i>({cartCount})</i></h2></div><button className="close-drawer" onClick={() => setCartOpen(false)} aria-label="Close bag"><CloseIcon/></button></div>{cartCount === 0 ? <div className="cart-empty"><div>📚</div><h3>A good book belongs in here.</h3><p>Find something that feels like your next chapter.</p><button className="button-dark" onClick={() => setCartOpen(false)}>Back to the books <ArrowIcon/></button></div> : <><div className="cart-offer">✳ <span>{subtotal > 699 ? "Your 5% order discount is ready." : <>Add <b>{money(Math.max(0, 700 - subtotal))}</b> more to unlock 5% off.</>}</span></div><div className="cart-lines">{Object.values(cart).map(({ product, quantity }) => <div className="cart-line" key={product.id}><div className="cart-thumb"><Image src={product.image} alt={product.title} fill sizes="80px"/></div><div className="cart-line-copy"><span>{product.category}</span><h3>{product.title}</h3><b>{money(product.price)}</b><div className="quantity-control"><button onClick={() => changeQuantity(product.id, -1)} aria-label="Decrease quantity">−</button><span>{quantity}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label="Increase quantity">+</button></div></div><button className="remove-line" onClick={() => changeQuantity(product.id, -quantity)} aria-label="Remove item"><CloseIcon/></button></div>)}</div><div className="cart-footer"><div className="subtotal-row"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>{subtotal > 699 && <div className="subtotal-row discount-row"><span>5% offer</span><strong>−{money(subtotal * 0.05)}</strong></div>}{subtotal > 699 && <div className="subtotal-row total-row"><span>Estimated total</span><strong>{money(subtotal * 0.95)}</strong></div>}<p>Shipping, taxes &amp; any lovely surprises calculated at checkout.</p><button className="checkout-button" onClick={() => setCheckoutNote(true)}>Continue to checkout <ArrowIcon/></button>{checkoutNote && <p className="checkout-note">Online checkout is coming soon. Your bag is saved here while you browse.</p>}<button className="keep-browsing" onClick={() => setCartOpen(false)}>Keep browsing</button></div></>}</aside></div>}
      {selectedProduct && <div className="product-modal-backdrop" onClick={() => setSelectedProduct(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={selectedProduct.title} onClick={(event) => event.stopPropagation()}><button className="close-drawer modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close product"><CloseIcon/></button><div className="modal-product-gallery"><div className="modal-product-art"><Image src={productDetail?.images[selectedImage]?.localSrc || selectedProduct.image} alt={selectedProduct.title} fill sizes="(max-width: 700px) 80vw, 360px"/></div>{productDetail && productDetail.images.length > 1 && <div className="modal-thumbnails">{productDetail.images.map((image, index) => <button className={selectedImage === index ? "thumbnail-active" : ""} key={image.id} onClick={() => setSelectedImage(index)} aria-label={`View product image ${index + 1}`}><Image src={image.localSrc} alt="" fill sizes="64px"/></button>)}</div>}</div><div className="modal-product-copy"><div className="eyebrow"><span/> {selectedProduct.category.toUpperCase()} · {selectedProduct.productType.toUpperCase()}</div><h2>{selectedProduct.title}</h2><div className="modal-price"><strong>{money(selectedProduct.price)}</strong>{selectedProduct.compareAt > selectedProduct.price && <del>{money(selectedProduct.compareAt)}</del>}</div>{detailLoading ? <p>Loading product details…</p> : productDetail && <><div className="product-facts"><span>SKU <b>{productDetail.variants[0]?.sku || "—"}</b></span><span>Availability <b>{selectedProduct.available ? "In stock" : "Sold out"}</b></span>{productDetail.variants[0]?.grams ? <span>Weight <b>{productDetail.variants[0].grams.toLocaleString()} g</b></span> : null}</div><p className="modal-description">{plainDescription(productDetail.body_html)}</p><div className="modal-tag-list">{productDetail.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></>}{!detailLoading && !productDetail && <p>Product description isn’t available right now.</p>}<button className="button-dark" disabled={!selectedProduct.available} onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}>{selectedProduct.available ? "Add to bag" : "Sold out"} <BagIcon/></button><span className="modal-delivery">✳ Thoughtfully packed · Delivery in 2–4 days</span></div></section></div>}
    </main>
  );
}
