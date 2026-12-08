import Image from "next/image";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="footer-brand-lockup" href="/" aria-label="BooksNow home">
            <Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} />
          </Link>
          <p>India’s bookstore for readers, students, and exam aspirants.<br />Discover, learn, and grow with BooksNow.</p>
          <div className="social-dots">
            <a href="#instagram" aria-label="Instagram">ig</a>
            <a href="#facebook" aria-label="Facebook">f</a>
            <a href="#youtube" aria-label="YouTube">▶</a>
          </div>
        </div>
        <div className="footer-column">
          <strong>BOOKS &amp; MORE</strong>
          <Link href="/collections">All collections</Link>
          <Link href="/collections/competitive-exam-books">Exam books</Link>
          <Link href="/collections/school-books">School books</Link>
          <Link href="/collections/novel">Novels &amp; stories</Link>
          <Link href="/collections/stationery">Stationery</Link>
        </div>
        <div className="footer-column">
          <strong>HELP &amp; INFORMATION</strong>
          <Link href="/about-us">About BooksNow</Link>
          <Link href="/faqs">FAQs</Link>
          <Link href="/shipping-policy">Shipping</Link>
          <Link href="/return-refund-policy">Returns &amp; refunds</Link>
          <Link href="/privacy-policy">Privacy policy</Link>
          <Link href="/terms-and-conditions">Terms &amp; conditions</Link>
        </div>
        <div className="footer-contact-card">
          <span>CONTACT US</span>
          <a href="tel:+919499237750"><span aria-hidden="true">☎</span>+91 9499 237750</a>
          <a href="mailto:BooksNow26@gmail.com"><span aria-hidden="true">✉</span>BooksNow26@gmail.com</a>
          <a href="https://maps.google.com/?q=Apna+Bazar%2C+Near+Bus+Stand%2C+Rewari%2C+Haryana+123401" target="_blank" rel="noreferrer"><span aria-hidden="true">⌖</span><span>Apna Bazar, Rewari,<br />Haryana, India</span></a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 BooksNow. All rights reserved.</span>
        <span>A home for every reader in India <b>♥</b></span>
      </div>
    </footer>
  );
}
