import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import catalog from "../../../data/product-index.json";
import productRecords from "../../../data/products.json";
import SiteFooter from "../../components/SiteFooter";
import DeliveryStrip from "../../components/DeliveryStrip";
import AddToCartButton from "../../components/AddToCartButton";
import { canonical, canonicalPath, excerpt, getConfiguredSiteUrl, plainText } from "../../../lib/seo";

type Product = (typeof productRecords)[number];
const products = productRecords as Product[];
const summaries = catalog as Array<(typeof catalog)[number]>;
const byHandle = new Map(products.map((product) => [product.handle, product]));
const categoryCollections: Record<string, string> = {
  Exams: "competitive-exam-books",
  School: "school-books",
  Novels: "novel",
  Gifting: "gift-items",
  Combos: "combos",
  Stationery: "stationery",
};

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map(({ handle }) => ({ slug: handle }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = byHandle.get(slug);
  if (!product) return { title: "Product not found", robots: { index: false, follow: true } };

  const description = excerpt(plainText(product.body_html) || product.title);
  const url = canonical(`/product/${product.handle}`);
  const hasSiteUrl = Boolean(getConfiguredSiteUrl());
  return {
    title: `${product.title} – Buy Online`,
    description,
    alternates: { canonical: url || canonicalPath(`/product/${product.handle}`) },
    openGraph: {
      type: "website",
      title: `${product.title} – BOOKSNOW`,
      description,
      ...(url ? { url } : {}),
      ...(hasSiteUrl ? { images: [{ url: product.image, alt: product.title }] } : {}),
    },
    twitter: { card: "summary_large_image", title: product.title, description, ...(hasSiteUrl ? { images: [product.image] } : {}) },
  };
}

function ProductJsonLd({ product }: { product: Product }) {
  const url = canonical(`/product/${product.handle}`);
  const productUrl = url || canonicalPath(`/product/${product.handle}`);

  const variant = product.variants[0];
  const description = plainText(product.body_html);
  const availability = variant?.available
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") || canonicalPath("/") },
      { "@type": "ListItem", position: 2, name: "Collections", item: canonical("/collections") || canonicalPath("/collections") },
      {
        "@type": "ListItem",
        position: 3,
        name: product.category,
        item: canonical(`/collections/${categoryCollections[product.category] || "all"}`) || canonicalPath(`/collections/${categoryCollections[product.category] || "all"}`),
      },
      { "@type": "ListItem", position: 4, name: product.title, item: productUrl },
    ],
  };
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description,
    image: product.images.map((image) => image.localSrc),
    category: product.category,
    ...(variant?.sku ? { sku: variant.sku } : {}),
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: variant?.price ?? product.price,
      availability,
      itemCondition: "https://schema.org/NewCondition",
    },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }}/>
  </>;
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = byHandle.get(slug);
  if (!product) notFound();

  const summary = summaries.find((item) => item.id === String(product.id));
  const price = Number(product.variants[0]?.price ?? product.price);
  const compareAt = Number(product.variants[0]?.compare_at_price ?? product.compareAt ?? 0);
  const related = products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .slice(0, 4);

  return <main className="seo-product-page">
    <ProductJsonLd product={product}/>
    <div className="announcement"><span>Sign up and get 5% off your first order.</span><Link href="/account/register">Sign up now</Link></div>
    <header className="seo-product-header"><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/collections/gift-items">Gifting</Link></nav><div className="seo-product-actions"><Link href="/wishlist">Saved</Link><Link href="/account">Account</Link><Link href="/cart">Bag</Link></div></header>
    <DeliveryStrip/>
    <nav className="seo-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/collections">Collections</Link><span>›</span><Link href={`/collections/${categoryCollections[product.category] || "all"}`}>{product.category}</Link><span>›</span><span aria-current="page">{product.title}</span></nav>
    <article className="seo-product-detail">
      <div className="seo-product-image"><Image src={product.images[0]?.localSrc || product.image} alt={product.title} fill priority sizes="(max-width: 760px) 90vw, 44vw"/></div>
      <div className="seo-product-copy"><p className="eyebrow">{product.category} · {product.product_type}</p><h1>{product.title}</h1><p className="seo-product-price">₹{price.toLocaleString("en-IN")}{compareAt > price && <del>₹{compareAt.toLocaleString("en-IN")}</del>}</p><p className="seo-stock" data-available={product.variants[0]?.available ? "true" : "false"}>{product.variants[0]?.available ? "In stock in catalog" : "Currently unavailable"}</p>{product.variants[0]?.sku && <p className="seo-product-sku">SKU: {product.variants[0].sku}</p>}{summary?.publisher && <p className="seo-product-sku">Publisher: {summary.publisher}</p>}<div className="seo-product-description">{plainText(product.body_html) || "Product details are not available."}</div><p className="seo-catalog-note">Product information and availability reflect the catalog data currently on this site. Checkout and payment are not enabled yet.</p>{summary ? <AddToCartButton product={summary} available={Boolean(product.variants[0]?.available)}/> : <Link className="button-dark seo-back-link" href={`/collections/${categoryCollections[product.category] || "all"}`}>Browse {product.category} <span>↗</span></Link>}</div>
    </article>
    {related.length > 0 && <section className="seo-related"><h2>More from {product.category}</h2><ul>{related.map((item) => <li key={item.id}><Link href={`/product/${item.handle}`}>{item.title}</Link><span> · ₹{Number(item.variants[0]?.price ?? item.price).toLocaleString("en-IN")}</span></li>)}</ul></section>}
    <SiteFooter/>
  </main>;
}
