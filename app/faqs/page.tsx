import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import DeliveryStrip from "../components/DeliveryStrip";
import { canonical, canonicalPath } from "../../lib/seo";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about BOOKSNOW's catalog, product information and how to contact the Rewari books and stationery store.",
  alternates: { canonical: canonical("/faqs") || canonicalPath("/faqs") },
};

const questions = [
  ["What can I find in the BOOKSNOW catalog?", "The catalog includes competitive exam books, school books, novels, combos, gift items and stationery. Browse the collections to explore the current selection."],
  ["Can I place and pay for an order on this website?", "This website currently supports catalog browsing only; it does not process orders or payments. Contact BOOKSNOW to ask about current ordering arrangements."],
  ["Does BOOKSNOW deliver in Rewari or elsewhere?", "Delivery availability and timing are not confirmed on this catalog. Please contact BOOKSNOW to check whether delivery is available for your location."],
  ["How can I check a product's price and availability?", "Open a product page to see its catalog price and stock status. Contact BOOKSNOW to confirm current availability before making a purchase."],
  ["How can I contact BOOKSNOW?", "Email BooksNow26@gmail.com or call (+91) 9499 237750. The contact page also lists the existing Rewari address."],
  ["Can I track an order or read the return policy here?", "This site has no order-tracking feature or published return policy. Contact BOOKSNOW directly for order updates or the current return terms before purchasing."],
];

export default function FaqsPage() {
  return <main className="business-info-page">
    <div className="announcement"><span>Sign up and get 5% off your first order.</span><Link href="/account/register">Sign up now</Link></div>
    <header><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/collections/gift-items">Gifting</Link><Link href="/collections">All books</Link><Link href="/contact">Contact</Link></nav></header>
    <DeliveryStrip/>
    <article>
      <p className="eyebrow">A FEW HELPFUL ANSWERS</p>
      <h1>Frequently asked questions</h1>
      <p className="business-info-lead">Find out what is available in the BOOKSNOW catalog and how to reach us about shopping.</p>
      <div className="faq-list">{questions.map(([question, answer]) => <section key={question}><h2>{question}</h2><p>{answer}</p></section>)}</div>
      <Link className="button-dark" href="/contact">Get in touch <span>↗</span></Link>
    </article>
    <SiteFooter/>
  </main>;
}
