import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import { blogPosts } from "../../data/blog-posts";
import { canonical, canonicalPath, indexingAllowed } from "../../lib/seo";

export const metadata: Metadata = {
  title: "BooksNow Journal",
  description: "Reading and study notes from BOOKSNOW.",
  alternates: { canonical: canonical("/blog") || canonicalPath("/blog") },
  robots: { index: blogPosts.length > 0 && indexingAllowed, follow: true },
};

export default function BlogIndexPage() {
  return <main className="business-info-page">
    <header><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav><Link href="/collections">Browse collections</Link><Link href="/contact">Contact</Link></nav></header>
    <article>
      <p className="eyebrow">FROM THE BOOKSHELF</p>
      <h1>BooksNow Journal</h1>
      {blogPosts.length ? <div className="faq-list">{blogPosts.map((post) => <section key={post.slug}><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.description}</p><small>By {post.author} · {post.datePublished}</small></section>)}</div> : <p className="business-info-lead">There are no published articles yet. New articles will appear here after editorial review.</p>}
    </article>
    <SiteFooter/>
  </main>;
}
