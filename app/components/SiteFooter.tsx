import Image from "next/image";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="footer-brand-lockup" href="/" aria-label="BooksNow home">
            <Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280}/>
          </Link>
          <p>Good books. Big plans.<br/>A little more you, every day.</p>
          <div className="social-dots"><a href="#instagram" aria-label="Instagram">ig</a><a href="#facebook" aria-label="Facebook">f</a><a href="#youtube" aria-label="YouTube">▶</a></div>
        </div>
        <div className="footer-column"><strong>TAKE A LOOK</strong><Link href="/collections/competitive-exam-books">Exam books</Link><Link href="/collections/school-books">School books</Link><Link href="/collections/novel">Novels &amp; stories</Link><Link href="/collections/stationery">Stationery</Link><Link href="/wishlist">Wishlist</Link><Link href="/blog">Journal</Link></div>
        <div className="footer-column"><strong>THE USEFUL BITS</strong><Link href="/collections">All collections</Link><Link href="/cart">Shopping bag</Link><Link href="/account">Account</Link><Link href="/orders">Orders</Link><Link href="/order-tracking">Track an order</Link><Link href="/about-us">About BOOKSNOW</Link><Link href="/faqs">FAQs</Link><Link href="/shipping-policy">Shipping</Link><Link href="/return-refund-policy">Returns &amp; refunds</Link><Link href="/cancellation-policy">Cancellations</Link><Link href="/privacy-policy">Privacy</Link><Link href="/terms-and-conditions">Terms</Link><Link href="/contact">Contact us</Link><a href="mailto:BooksNow26@gmail.com">Email us</a><a href="tel:+919499237750">Call BooksNow</a></div>
        <div className="footer-contact-card">
          <span>✳ HERE TO HELP</span>
          <a href="mailto:BooksNow26@gmail.com"><span aria-hidden="true">✉</span>BooksNow26@gmail.com</a>
          <a href="https://maps.google.com/?q=Apna+Bazar%2C+Near+Bus+Stand%2C+Rewari%2C+Haryana+123401" target="_blank" rel="noreferrer"><span aria-hidden="true">⌖</span><span>Apna Bazar, Near Bus Stand,<br/>Rewari, Haryana, 123401</span></a>
          <a className="footer-phone" href="tel:+919499237750">(+91) 9499 237750</a>
        </div>
      </div>
      <div className="footer-bottom"><span>© 2026 BooksNow · India</span><span>Made for every next chapter <b>♡</b></span><span>Good things travel in books ✳</span></div>
    </footer>
  );
}
