"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import catalog from "../data/product-index.json";
import SiteFooter from "./components/SiteFooter";
import { useStore } from "../lib/store-context";

type Product = (typeof catalog)[number];
type ProductDetail = Product & {
  body_html: string;
  product_type: string;
  variants: Array<{
    id: number;
    sku: string;
    title: string;
    price: string;
    available: boolean;
    grams?: number;
    inventory_quantity?: number | null;
  }>;
  images: Array<{
    id: number;
    localSrc: string;
    src: string;
    width: number;
    height: number;
    position: number;
  }>;
};
type Category =
  | "All books"
  | "Exams"
  | "School"
  | "Novels"
  | "Gifting"
  | "Combos"
  | "Stationery";
const categories: Category[] = [
  "All books",
  "Exams",
  "School",
  "Novels",
  "Gifting",
  "Combos",
  "Stationery",
];
const money = (value: number) =>
  `₹${Math.round(value).toLocaleString("en-IN")}`;
const plainDescription = (html: string) =>
  html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 8h14l1 12H4L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}
function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={filled ? "is-filled" : ""}
    >
      <path d="M20.3 5.8a5 5 0 0 0-7.1 0L12 7l-1.2-1.2a5 5 0 0 0-7.1 7.1l1.2 1.2L12 21l7.1-6.9 1.2-1.2a5 5 0 0 0 0-7.1Z" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function ProductCard({
  product,
  onAdd,
  liked,
  onLike,
  onView,
}: {
  product: Product;
  onAdd: (product: Product) => void;
  liked: boolean;
  onLike: (id: string) => void;
  onView: (product: Product) => void;
}) {
  const discount = product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;
  return (
    <article className="product-card">
      <div className="product-art">
        {discount > 0 && <span className="discount-tag">{discount}% off</span>}
        {!product.available && <span className="stock-tag">Sold out</span>}
        <button
          className={`heart-button ${liked ? "liked" : ""}`}
          aria-label={liked ? "Remove from favourites" : "Add to favourites"}
          onClick={() => onLike(product.id)}
        >
          <HeartIcon filled={liked} />
        </button>
        <a
          className="cover-link"
          href={`#book-${product.id}`}
          aria-label={`View ${product.title}`}
          onClick={(event) => {
            event.preventDefault();
            onView(product);
          }}
        >
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 44vw, (max-width: 1000px) 30vw, 210px"
          />
        </a>
      </div>
      <div className="product-meta">
        <span>{product.category}</span>
        <span className="meta-dot">·</span>
        <span>{product.author}</span>
      </div>
      <h3>
        <Link href={`/product/${product.handle}`}>{product.title}</Link>
      </h3>
      <div className="price-row">
        <strong>{money(product.price)}</strong>
        {product.compareAt > product.price && (
          <del>{money(product.compareAt)}</del>
        )}
      </div>
      <button
        className="quick-add"
        disabled={!product.available}
        onClick={() => onAdd(product)}
      >
        {product.available ? (
          <>
            <BagIcon /> Add to cart
          </>
        ) : (
          "Sold out"
        )}
      </button>
    </article>
  );
}

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All books");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const {
    cart,
    cartCount,
    subtotal,
    favorites,
    addToCart: addProductToCart,
    changeQuantity: changeCartQuantity,
    toggleFavorite,
  } = useStore();
  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productDetail, setProductDetail] = useState<ProductDetail | null>(
    null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [visibleCount, setVisibleCount] = useState(5);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newsletterJoined, setNewsletterJoined] = useState(false);

  const filtered = useMemo(() => {
    let list = catalog.filter((product) => {
      const matchesCategory =
        activeCategory === "All books" || product.category === activeCategory;
      const matchesSearch =
        `${product.title} ${product.handle} ${product.author} ${product.category} ${product.productType} ${product.tags.join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase().trim());
      return (
        matchesCategory &&
        matchesSearch &&
        (!showFavorites || favorites.has(product.id))
      );
    });
    list = [...list];
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    if (sort === "featured")
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    return list;
  }, [activeCategory, search, sort, showFavorites, favorites]);

  function addToCart(product: Product) {
    addProductToCart(product);
    setCartOpen(true);
  }
  function changeQuantity(id: string, delta: number) {
    changeCartQuantity(id, delta);
  }
  function showCategory(category: Category) {
    setActiveCategory(category);
    setShowFavorites(false);
    setSearch("");
    setVisibleCount(5);
    document
      .getElementById("collection")
      ?.scrollIntoView({ behavior: "smooth" });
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
      setProductDetail((await response.json()) as ProductDetail);
    } catch {
      setProductDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-spark">✳</span> One day delivery in Rewari
        &amp; Delhi NCR <span className="announcement-divider">·</span>{" "}
        <strong>5% OFF on orders above ₹699</strong>{" "}
        <span className="announcement-arrow">↗</span>
      </div>
      <header className="site-header">
        <button
          className="menu-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          <span />
          <span />
          <span />
        </button>
        <a className="brand" href="#top" aria-label="BOOKSNOW home">
          <Image
            src="/images/booksnow-horizontal.png"
            alt="BOOKSNOW"
            width={2000}
            height={280}
            priority
          />
        </a>
        <nav
          className={`main-nav ${mobileMenu ? "nav-open" : ""}`}
          aria-label="Main navigation"
        >
          <button
            onClick={() =>
              document
                .getElementById("categories")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Categories <span className="nav-chevron">⌄</span>
          </button>
          <button
            onClick={() =>
              document
                .getElementById("bestsellers")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Deals
          </button>
          <button
            onClick={() =>
              document
                .getElementById("new-arrivals")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            New Arrivals
          </button>
          <button
            onClick={() =>
              document
                .getElementById("bestsellers")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Best Sellers
          </button>
          <button
            onClick={() =>
              window.location.assign("/collections/competitive-exam-books")
            }
          >
            Competitive Exams
          </button>
          <button onClick={() => window.location.assign("/about-us")}>
            About Us
          </button>
        </nav>
        <div className="header-actions">
          <label className="header-search">
            <SearchIcon />
            <input
              aria-label="Search books"
              placeholder="Search by title, author, subject or exam..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisibleCount(5);
              }}
            />
            <button
              type="button"
              className="search-submit"
              onClick={() =>
                document
                  .getElementById("collection")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Search
            </button>
          </label>
          <Link className="account-header-link" href="/account">
            Account
          </Link>
          <Link className="account-header-link" href="/wishlist">
            Saved
          </Link>
          <button
            className={`icon-action favourites-action ${showFavorites ? "favorite-active" : ""}`}
            aria-label={`Favourites, ${favorites.size} saved`}
            onClick={() => {
              setActiveCategory("All books");
              setSearch("");
              setShowFavorites(!showFavorites);
              document
                .getElementById("collection")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <HeartIcon filled={showFavorites} />
          </button>
          <button
            className="bag-action"
            aria-label={`Open bag, ${cartCount} items`}
            onClick={() => setCartOpen(true)}
          >
            <BagIcon />
            <span className="bag-label">Bag</span>
            <span className="bag-count">{cartCount}</span>
          </button>
        </div>
      </header>
      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> THE GOOD STUFF STARTS HERE
          </div>
          <h1>
            Books that move
            <br />
            <em>you forward.</em>
          </h1>
          <p>
            Find your next favorite read, exam guide, or school essential.
            Thoughtfully picked for every next chapter.
          </p>
          <div className="hero-ctas">
            <button
              className="button-dark"
              onClick={() => showCategory("Exams")}
            >
              Explore exam books <ArrowIcon />
            </button>
            <button
              className="text-link"
              onClick={() => showCategory("All books")}
            >
              Take a look around <span>↗</span>
            </button>
          </div>
          <div className="hero-note">
            <span className="hero-note-mark">✦</span>
            <span>
              Books for readers &amp; learners
              <br />
              <strong>across India</strong>
            </span>
          </div>
          <span className="scribble scribble-one">✳</span>
          <span className="scribble scribble-two">↗</span>
        </div>
        <div className="hero-visual">
          <Image
            src="/images/homepage-assets/booksnow-hero-stack-parcel.png"
            alt="A stack of colorful books ready for delivery"
            fill
            priority
            sizes="(max-width: 800px) 100vw, 55vw"
          />
          <div className="hero-image-caption">
            <span className="caption-dot" /> THE NEXT CHAPTER IS YOURS
          </div>
          <span className="hero-sunburst">✳</span>
        </div>
        <div className="hero-index">
          <span>01</span>
          <span /> 03
        </div>
      </section>

      <section className="benefits-row" aria-label="Store benefits">
        <div>
          <span className="benefit-icon">↗</span>
          <span>
            <b>Quick delivery</b>
            <small>Rewari &amp; Delhi NCR</small>
          </span>
        </div>
        <div>
          <span className="benefit-icon">✳</span>
          <span>
            <b>Books for every goal</b>
            <small>School, exams &amp; stories</small>
          </span>
        </div>
        <div>
          <span className="benefit-icon">↻</span>
          <span>
            <b>Easy returns</b>
            <small>See our return policy</small>
          </span>
        </div>
        <div>
          <span className="benefit-icon">♡</span>
          <span>
            <b>Here to help</b>
            <small>Talk to our team</small>
          </span>
        </div>
      </section>

      <section className="category-section section-wrap" id="categories">
        <div className="section-heading">
          <h2>Shop by <em>Category</em></h2>
        </div>
        <div className="category-grid">
          {[
            [
              "Fiction",
              "category-fiction.png",
              "Stories for every mood",
              "Novels",
            ],
            [
              "Exam prep",
              "category-exam-prep.png",
              "Make your next move count",
              "Exams",
            ],
            [
              "School books",
              "category-school-books.png",
              "Build a bright foundation",
              "School",
            ],
            [
              "Children",
              "category-children.png",
              "Little readers, big worlds",
              "Novels",
            ],
            [
              "Self help",
              "category-self-help.png",
              "Grow at your own pace",
              "Gifting",
            ],
            [
              "Competitive exams",
              "category-competitive-exams.png",
              "Ready for what’s next",
              "Exams",
            ],
          ].map(([label, image, caption, category], index) => (
            <button
              className="category-tile category-art-tile"
              key={label}
              onClick={() => showCategory(category as Category)}
            >
              <span className="category-art">
                <Image
                  src={`/images/homepage-assets/${image}`}
                  alt=""
                  fill
                  sizes="(max-width: 700px) 40vw, 180px"
                />
              </span>
              <span className="tile-number">0{index + 1} / BOOKSHELF</span>
              <span className="tile-caption">
                <b>{label}</b>
                <small>
                  {caption} <span>↗</span>
                </small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="top-categories-section section-wrap">
        <div className="section-heading">
          <h2>Top <em>Categories</em></h2>
          <button
            className="outline-link"
            onClick={() => window.location.assign("/collections")}
          >
            View all <ArrowIcon />
          </button>
        </div>
        <div className="top-category-grid">
          {[
            [
              "Fiction & Literature",
              "Stories, novels and timeless reads",
              "/images/feature/hindi-novels.webp",
              "Novels",
            ],
            [
              "UPSC & State Exams",
              "Preparation for the next big goal",
              "/images/feature/mppsc-books.webp",
              "Exams",
            ],
            [
              "NEET & JEE",
              "Study guides for medical and engineering",
              "/images/homepage-assets/category-exam-prep.png",
              "Exams",
            ],
            [
              "School & NCERT",
              "Learning essentials for every class",
              "/images/homepage-assets/category-school-books.png",
              "School",
            ],
          ].map(([title, caption, image, category]) => (
            <button
              className="top-category-card"
              key={title}
              onClick={() => showCategory(category as Category)}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 700px) 90vw, 25vw"
              />
              <span className="top-category-copy">
                <b>{title}</b>
                <small>{caption}</small>
                <span className="top-category-cta">
                  Explore <ArrowIcon />
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="collection-section" id="collection">
        <div className="section-wrap">
          <div className="section-heading collection-heading" id="bestsellers">
            <div>
              <div className="eyebrow">
                <span />{" "}
                {showFavorites ? "BOOKS YOU'VE SAVED" : "READER FAVOURITES"}
              </div>
              <h2>
                {showFavorites ? (
                  <>
                    Your <em>favourites.</em>
                  </>
                ) : (
                  <>Bestsellers</>
                )}
              </h2>
            </div>
            <button
              className="outline-link"
              onClick={() => window.location.assign("/collections")}
            >
              View all <ArrowIcon />
            </button>
          </div>
          <div className="filter-row">
            <div
              className="filter-tabs"
              role="tablist"
              aria-label="Filter by category"
            >
              {categories.map((category) => (
                <button
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={activeCategory === category ? "filter-active" : ""}
                  key={category}
                  onClick={() => {
                    setActiveCategory(category);
                    setVisibleCount(5);
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
            <label className="sort-select">
              Sort by{" "}
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Our picks</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
              <span>⌄</span>
            </label>
          </div>
          {search && (
            <div className="results-note">
              Showing results for <strong>“{search}”</strong>
              <button onClick={() => setSearch("")}>
                Clear <CloseIcon />
              </button>
            </div>
          )}
          {filtered.length ? (
            <div className="products-grid">
              {filtered.slice(0, visibleCount).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                  liked={favorites.has(product.id)}
                  onLike={toggleFavorite}
                  onView={openProduct}
                />
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <span>◌</span>
              <h3>
                {showFavorites
                  ? "No saved books yet"
                  : "No books on this shelf yet"}
              </h3>
              <p>
                {showFavorites
                  ? "Tap the little heart on a book to save it here."
                  : "Try another search or browse all of our shelves."}
              </p>
              <button
                className="button-dark"
                onClick={() => {
                  setSearch("");
                  setShowFavorites(false);
                  setActiveCategory("All books");
                  setVisibleCount(5);
                }}
              >
                Browse all books <ArrowIcon />
              </button>
            </div>
          )}
          {filtered.length > visibleCount && (
            <div className="collection-bottom">
              <span>
                Showing {visibleCount} of {filtered.length} books
              </span>
              <button
                className="outline-link"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + 12, filtered.length),
                  )
                }
              >
                Load more books <ArrowIcon />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="editorial-section section-wrap">
        <div className="editorial-image exam-art-panel">
          <Image
            src="/images/homepage-assets/booksnow-exam-student.png"
            alt="A student studying with books and a notebook"
            fill
            sizes="(max-width: 700px) 100vw, 50vw"
          />
        </div>
        <div className="editorial-copy">
          <div className="eyebrow">
            <span /> YOUR EXAM PREP ZONE
          </div>
          <h2>
            Ace your exams
            <br />
            with the <em>right books.</em>
          </h2>
          <p>
            From school essentials to competitive exam preparation, find the
            study material for the goal you’re working toward.
          </p>
          <button className="button-dark" onClick={() => showCategory("Exams")}>
            Explore exam books <ArrowIcon />
          </button>
          <span className="editorial-doodle">✳</span>
        </div>
      </section>

      <section className="new-arrivals-section section-wrap" id="new-arrivals">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span /> JUST ADDED TO THE SHELF
            </div>
            <h2>
              New <em>arrivals</em>
            </h2>
          </div>
          <button
            className="outline-link"
            onClick={() => window.location.assign("/collections")}
          >
            View all <ArrowIcon />
          </button>
        </div>
        <div className="new-arrivals-grid">
          {catalog.slice(0, 4).map((product) => (
            <ProductCard
              key={`new-${product.id}`}
              product={product}
              onAdd={addToCart}
              liked={favorites.has(product.id)}
              onLike={toggleFavorite}
              onView={openProduct}
            />
          ))}
        </div>
      </section>

      <section className="reader-section section-wrap">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span /> A BOOKSHELF FOR REAL LIFE
            </div>
            <h2>
              Made for your next <em>chapter.</em>
            </h2>
          </div>
        </div>
        <div className="reader-grid">
          <article>
            <Image
              src="/images/homepage-assets/reader-student.png"
              alt="Representative portrait artwork of a student reader"
              width={92}
              height={92}
            />
            <div>
              <strong>For the exam season</strong>
              <p>
                Study guides and practice books to help you prepare for the next
                big step.
              </p>
            </div>
          </article>
          <article>
            <Image
              src="/images/homepage-assets/reader-parent.png"
              alt="Representative portrait artwork of a parent choosing books"
              width={92}
              height={92}
            />
            <div>
              <strong>For growing minds</strong>
              <p>
                School books, stories and everyday learning for curious young
                readers.
              </p>
            </div>
          </article>
          <article>
            <Image
              src="/images/homepage-assets/reader-young-reader.png"
              alt="Representative portrait artwork of a reader"
              width={92}
              height={92}
            />
            <div>
              <strong>For a little escape</strong>
              <p>
                Fresh reads and thoughtful picks for a slower, cozier moment.
              </p>
            </div>
          </article>
        </div>
        <p className="reader-art-note">
          Reader portraits are representative artwork.
        </p>
      </section>

      <section className="quote-section">
        <span className="quote-mark">“</span>
        <blockquote>
          Books open doors. You bring the <em>brilliant ideas.</em>
        </blockquote>
        <div className="quote-caption">
          <span /> A NOTE FROM THE BOOKSNOW SHELF
        </div>
      </section>

      <section className="newsletter-section">
        <div className="newsletter-star">✳</div>
        <div className="newsletter-copy">
          <div className="eyebrow">
            <span /> LETTERS FROM THE BOOKSHELF
          </div>
          <h2>
            Something good,
            <br />
            every now &amp; <em>then.</em>
          </h2>
          <p>
            New arrivals, little surprises &amp; first dibs on the good stuff.
            No noise, just notes.
          </p>
        </div>
        <form
          className="newsletter-form"
          onSubmit={(event) => {
            event.preventDefault();
            setNewsletterJoined(true);
          }}
        >
          <label htmlFor="email">
            {newsletterJoined ? "YOU'RE ON THE LIST" : "YOUR EMAIL ADDRESS"}
          </label>
          <div>
            <input
              type="email"
              id="email"
              placeholder={
                newsletterJoined ? "Thanks for joining us!" : "you@example.com"
              }
              required
              disabled={newsletterJoined}
            />
            <button aria-label="Subscribe" disabled={newsletterJoined}>
              <ArrowIcon />
            </button>
          </div>
          <small>
            {newsletterJoined
              ? "Look out for a little note from our bookshelves."
              : "By subscribing, you agree to receive the occasional lovely email."}
          </small>
        </form>
      </section>

      <SiteFooter />

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside
            className="cart-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <span className="eyebrow">
                  <span /> YOUR LITTLE STACK
                </span>
                <h2>
                  Your bag <i>({cartCount})</i>
                </h2>
              </div>
              <button
                className="close-drawer"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
              >
                <CloseIcon />
              </button>
            </div>
            {cartCount === 0 ? (
              <div className="cart-empty">
                <div>📚</div>
                <h3>A good book belongs in here.</h3>
                <p>Find something that feels like your next chapter.</p>
                <button
                  className="button-dark"
                  onClick={() => setCartOpen(false)}
                >
                  Back to the books <ArrowIcon />
                </button>
              </div>
            ) : (
              <>
                <div className="cart-offer">
                  ✳{" "}
                  <span>
                    {subtotal > 699 ? (
                      "Your 5% order discount is ready."
                    ) : (
                      <>
                        Add <b>{money(Math.max(0, 700 - subtotal))}</b> more to
                        unlock 5% off.
                      </>
                    )}
                  </span>
                </div>
                <div className="cart-lines">
                  {Object.values(cart).map(({ product, quantity }) => (
                    <div className="cart-line" key={product.id}>
                      <div className="cart-thumb">
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          sizes="80px"
                        />
                      </div>
                      <div className="cart-line-copy">
                        <span>{product.category}</span>
                        <h3>{product.title}</h3>
                        <b>{money(product.price)}</b>
                        <div className="quantity-control">
                          <button
                            onClick={() => changeQuantity(product.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            onClick={() => changeQuantity(product.id, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove-line"
                        onClick={() => changeQuantity(product.id, -quantity)}
                        aria-label="Remove item"
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="cart-footer">
                  <div className="subtotal-row">
                    <span>Subtotal</span>
                    <strong>{money(subtotal)}</strong>
                  </div>
                  {subtotal > 699 && (
                    <div className="subtotal-row discount-row">
                      <span>5% offer</span>
                      <strong>−{money(subtotal * 0.05)}</strong>
                    </div>
                  )}
                  {subtotal > 699 && (
                    <div className="subtotal-row total-row">
                      <span>Estimated total</span>
                      <strong>{money(subtotal * 0.95)}</strong>
                    </div>
                  )}
                  <p>
                    Shipping and any applicable offer will be confirmed when
                    checkout is enabled.
                  </p>
                  <Link
                    className="checkout-button"
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                  >
                    View shopping bag <ArrowIcon />
                  </Link>
                  <button
                    className="keep-browsing"
                    onClick={() => setCartOpen(false)}
                  >
                    Keep browsing
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
      {selectedProduct && (
        <div
          className="product-modal-backdrop"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selectedProduct.title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="close-drawer modal-close"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product"
            >
              <CloseIcon />
            </button>
            <div className="modal-product-gallery">
              <div className="modal-product-art">
                <Image
                  src={
                    productDetail?.images[selectedImage]?.localSrc ||
                    selectedProduct.image
                  }
                  alt={selectedProduct.title}
                  fill
                  sizes="(max-width: 700px) 80vw, 360px"
                />
              </div>
              {productDetail && productDetail.images.length > 1 && (
                <div className="modal-thumbnails">
                  {productDetail.images.map((image, index) => (
                    <button
                      className={
                        selectedImage === index ? "thumbnail-active" : ""
                      }
                      key={image.id}
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View product image ${index + 1}`}
                    >
                      <Image src={image.localSrc} alt="" fill sizes="64px" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-product-copy">
              <div className="eyebrow">
                <span /> {selectedProduct.category.toUpperCase()} ·{" "}
                {selectedProduct.productType.toUpperCase()}
              </div>
              <h2>{selectedProduct.title}</h2>
              <div className="modal-price">
                <strong>{money(selectedProduct.price)}</strong>
                {selectedProduct.compareAt > selectedProduct.price && (
                  <del>{money(selectedProduct.compareAt)}</del>
                )}
              </div>
              {detailLoading ? (
                <p>Loading product details…</p>
              ) : (
                productDetail && (
                  <>
                    <div className="product-facts">
                      <span>
                        SKU <b>{productDetail.variants[0]?.sku || "—"}</b>
                      </span>
                      <span>
                        Availability{" "}
                        <b>
                          {selectedProduct.available ? "In stock" : "Sold out"}
                        </b>
                      </span>
                      {productDetail.variants[0]?.grams ? (
                        <span>
                          Weight{" "}
                          <b>
                            {productDetail.variants[0].grams.toLocaleString()} g
                          </b>
                        </span>
                      ) : null}
                    </div>
                    <p className="modal-description">
                      {plainDescription(productDetail.body_html)}
                    </p>
                    <div className="modal-tag-list">
                      {productDetail.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </>
                )
              )}
              {!detailLoading && !productDetail && (
                <p>Product description isn’t available right now.</p>
              )}
              <button
                className="button-dark"
                disabled={!selectedProduct.available}
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
              >
                {selectedProduct.available ? "Add to bag" : "Sold out"}{" "}
                <BagIcon />
              </button>
              <span className="modal-delivery">
                ✳ Fast home delivery in Rewari &amp; Delhi NCR in 2–3 days* ·
                *On minimum order
              </span>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
