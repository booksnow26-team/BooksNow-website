import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { blogPosts } from "../../../data/blog-posts";
import { canonical, canonicalPath, excerpt } from "../../../lib/seo";

type PageProps = { params: Promise<{ slug: string }> };
const postsBySlug = new Map(blogPosts.map((post) => [post.slug, post]));

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = postsBySlug.get(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: true } };
  const url = canonical(`/blog/${post.slug}`);
  const description = excerpt(post.description);
  return {
    title: post.title,
    description,
    alternates: { canonical: url || canonicalPath(`/blog/${post.slug}`) },
    openGraph: { type: "article", title: post.title, description, ...(url ? { url, images: [{ url: post.image, alt: post.title }] } : {}), publishedTime: post.datePublished, modifiedTime: post.dateModified, authors: [post.author] },
    twitter: { card: "summary_large_image", title: post.title, description, ...(url ? { images: [post.image] } : {}) },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = postsBySlug.get(slug);
  if (!post) notFound();

  const articleUrl = canonical(`/blog/${post.slug}`) || canonicalPath(`/blog/${post.slug}`);
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    author: { "@type": "Person", name: post.author },
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    image: post.image,
    mainEntityOfPage: articleUrl,
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") || canonicalPath("/") },
      { "@type": "ListItem", position: 2, name: "BooksNow Journal", item: canonical("/blog") || canonicalPath("/blog") },
      { "@type": "ListItem", position: 3, name: post.title, item: articleUrl },
    ],
  };

  return <main className="business-info-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }}/>
    <header><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav><Link href="/blog">Journal</Link><Link href="/contact">Contact</Link></nav></header>
    <article>
      <p className="eyebrow"><Link href="/blog">BOOKSNOW JOURNAL</Link></p>
      <h1>{post.title}</h1>
      <p className="business-info-lead">{post.description}</p>
      <p>By {post.author} · Published {post.datePublished}{post.dateModified !== post.datePublished ? ` · Updated ${post.dateModified}` : ""}</p>
      <Image src={post.image} alt={post.title} width={1200} height={630} sizes="(max-width: 800px) 90vw, 744px" className="article-feature-image"/>
      {post.paragraphs.map((paragraph, index) => <p key={`${post.slug}-${index}`}>{paragraph}</p>)}
    </article>
  </main>;
}
