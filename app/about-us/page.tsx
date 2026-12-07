import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import DeliveryStrip from "../components/DeliveryStrip";
import { canonical, canonicalPath } from "../../lib/seo";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about BOOKSNOW, a Rewari-based books and stationery catalog for readers, students and learners.",
  alternates: { canonical: canonical("/about-us") || canonicalPath("/about-us") },
};

export default function AboutUsPage() {
  return <main className="business-info-page">
    <div className="announcement"><span>Sign up and get 5% off your first order.</span><Link href="/account/register">Sign up now</Link></div>
    <header><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/collections/gift-items">Gifting</Link><Link href="/collections">All books</Link><Link href="/contact">Contact</Link></nav></header>
    <DeliveryStrip/>
    <article>
      <p className="eyebrow">BOOKS · LEARNING · STATIONERY</p>
      <h1>A shelf for your next step.</h1>
      <p className="business-info-lead">BOOKSNOW is a Rewari-based books and stationery catalog for readers, students and learners.</p>
      <h2>What you can browse</h2>
      <p>The catalog includes competitive exam preparation books, school books, novels, book combos, gift items and stationery. Explore the curated collections to find products by subject and type, then open a product page for its available description, price and catalog stock status.</p>
      <h2>Questions about shopping</h2>
      <p>This website currently provides catalog browsing and does not process online orders or payments. For current ordering arrangements, delivery coverage or product availability, contact BOOKSNOW directly.</p>
      <Link className="button-dark" href="/contact">Contact BOOKSNOW <span>↗</span></Link>
    </article>
    <SiteFooter/>
  </main>;
}
