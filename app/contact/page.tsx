import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";

export const metadata: Metadata = {
  title: "Contact BooksNow | We’re here to help",
  description: "Get in touch with BooksNow by email or phone, or visit us in Rewari, Haryana.",
};

export default function ContactPage() {
  return (
    <main className="contact-page-shell">
      <div className="announcement"><span className="announcement-spark">✳</span> Books for every next chapter <span className="announcement-divider">·</span> <strong>5% OFF on orders above ₹699</strong></div>
      <header className="site-header collection-header">
        <Link className="brand" href="/"><Image src="/images/logo.png" alt="BooksNow" width={56} height={56} priority/><span className="brand-name">BooksNow</span></Link>
        <nav className="main-nav" aria-label="Main navigation"><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/collections/gift-items">Gifting</Link><Link href="/collections/combos">Combos</Link><Link href="/collections/stationery">Stationery</Link></nav>
        <Link className="bag-action" href="/collections/all"><span className="bag-label">Shop BooksNow</span><span>↗</span></Link>
      </header>
      <div className="delivery-strip"><span className="delivery-icon">✦</span> Thoughtfully packed <i/><span>Delivery in 2–4 days</span><span className="strip-side">5% OFF above ₹699 <span>✳</span></span></div>

      <section className="contact-page">
        <div className="collection-breadcrumb"><Link href="/">Home</Link><span>›</span><span>Contact us</span></div>
        <div className="contact-page-heading"><div className="eyebrow"><span/> WE’RE HERE FOR YOU</div><h1>Let’s talk <em>books.</em></h1><p>Questions about an order, a title, or finding your next read? Reach out and we’ll be glad to help.</p></div>
        <div className="contact-page-grid">
          <a className="contact-detail-card" href="mailto:BooksNow26@gmail.com"><span className="contact-detail-icon" aria-hidden="true">✉</span><span className="contact-detail-label">EMAIL US</span><strong>BooksNow26@gmail.com</strong><small>Send us a note any time.</small></a>
          <a className="contact-detail-card" href="tel:+919499237750"><span className="contact-detail-icon" aria-hidden="true">☎</span><span className="contact-detail-label">CALL US</span><strong>(+91) 9499 237750</strong><small>We’re happy to help over the phone.</small></a>
          <a className="contact-detail-card contact-address-card" href="https://maps.google.com/?q=Apna+Bazar%2C+Near+Bus+Stand%2C+Rewari%2C+Haryana+123401" target="_blank" rel="noreferrer"><span className="contact-detail-icon" aria-hidden="true">⌖</span><span className="contact-detail-label">FIND US</span><strong>Apna Bazar, Near Bus Stand</strong><small>Rewari, Haryana, 123401 <span>↗</span></small></a>
        </div>
        <div className="contact-page-note"><span>✳</span><p>BooksNow is here to help you find the right book for your next step.</p></div>
      </section>
      <SiteFooter/>
    </main>
  );
}
