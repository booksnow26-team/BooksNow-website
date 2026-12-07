"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, ReactNode, useState } from "react";
import catalog from "../../data/product-index.json";
import { useStore } from "../../lib/store-context";
import SiteFooter from "../components/SiteFooter";
import DeliveryStrip from "../components/DeliveryStrip";

type Product = (typeof catalog)[number];
type AuthMode = "login" | "register" | "reset";
const money = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

function CustomerHeader() {
  const { cartCount } = useStore();
  return <>
    <div className="announcement"><span>Sign up and get 5% off your first order.</span><Link href="/account/register">Sign up now</Link></div>
    <header className="customer-header"><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav aria-label="Store navigation"><Link href="/collections">Shop</Link><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/school-books">School</Link><Link href="/collections/novel">Novels</Link><Link href="/wishlist">Saved</Link><Link href="/account">Account</Link><Link href="/cart">Bag ({cartCount})</Link></nav></header>
    <DeliveryStrip/>
  </>;
}

function PageShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return <main className="customer-page"><CustomerHeader/><div className="customer-page-inner"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{children}</div><SiteFooter/></main>;
}

export function CartPage() {
  const { cart, subtotal, changeQuantity, removeFromCart } = useStore();
  const lines = Object.values(cart);
  const discount = subtotal > 699 ? subtotal * 0.05 : 0;
  return <PageShell eyebrow="YOUR BOOKSNOW BAG" title="Your bag">
    {lines.length ? <div className="customer-cart-layout"><section className="customer-card customer-cart-lines" aria-label="Items in your bag">{lines.map(({ product, quantity }) => <article className="customer-cart-line" key={product.id}><Link className="customer-cart-image" href={`/product/${product.handle}`}><Image src={product.image} alt={product.title} fill sizes="90px"/></Link><div className="customer-cart-copy"><Link href={`/product/${product.handle}`}>{product.title}</Link><span>{money(product.price)} each</span><div className="customer-quantity"><button onClick={() => changeQuantity(product.id, -1)} aria-label={`Decrease ${product.title} quantity`}>−</button><span>{quantity}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label={`Increase ${product.title} quantity`}>+</button><button className="customer-remove" onClick={() => removeFromCart(product.id)}>Remove</button></div></div><strong>{money(product.price * quantity)}</strong></article>)}</section><aside className="customer-card customer-summary"><h2>Summary</h2><p><span>Subtotal</span><strong>{money(subtotal)}</strong></p>{discount > 0 && <p><span>5% offer</span><strong>−{money(discount)}</strong></p>}<p className="customer-total"><span>Estimated total</span><strong>{money(subtotal - discount)}</strong></p><small>Shipping and final availability are confirmed when ordering is enabled.</small><Link className="button-dark" href="/checkout">Continue to checkout <span>→</span></Link><Link className="customer-secondary-link" href="/collections">Continue browsing</Link></aside></div> : <section className="customer-card customer-empty"><h2>Your bag is empty</h2><p>Browse the catalog and add a book or stationery item to your bag.</p><Link className="button-dark" href="/collections">Browse collections <span>→</span></Link></section>}
  </PageShell>;
}

export function WishlistPage() {
  const { favorites, toggleFavorite } = useStore();
  const saved = (catalog as Product[]).filter((product) => favorites.has(product.id));
  return <PageShell eyebrow="SAVED FOR LATER" title="Your wishlist">
    {saved.length ? <div className="customer-wishlist">{saved.map((product) => <article className="customer-card customer-wishlist-item" key={product.id}><Link className="customer-cart-image" href={`/product/${product.handle}`}><Image src={product.image} alt={product.title} fill sizes="120px"/></Link><div><Link href={`/product/${product.handle}`}>{product.title}</Link><p>{money(product.price)}</p><button className="customer-text-button" onClick={() => toggleFavorite(product.id)}>Remove from wishlist</button></div></article>)}</div> : <section className="customer-card customer-empty"><h2>No saved items yet</h2><p>Use the heart on a product card to keep it here.</p><Link className="button-dark" href="/collections">Explore the catalog <span>→</span></Link></section>}
  </PageShell>;
}

export function AccountPage() {
  return <PageShell eyebrow="YOUR BOOKSNOW ACCOUNT" title="Account">
    <section className="customer-card customer-empty"><h2>Account services are not connected yet</h2><p>You can browse and save items in this browser. Sign-in, account creation and order history need an account service.</p><div className="customer-action-row"><Link className="button-dark" href="/account/login">Sign in</Link><Link className="button-light" href="/account/register">Create account</Link></div><Link className="customer-secondary-link" href="/orders">View order history</Link></section>
  </PageShell>;
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const [message, setMessage] = useState("");
  const title = mode === "register" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back";
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage("Account services are not connected yet. No information was sent or saved.");
  };
  return <PageShell eyebrow="BOOKSNOW ACCOUNT" title={title}>
    <form className="customer-card customer-form" onSubmit={onSubmit}>
      <p className="customer-notice">This is the account page preview. Details entered here are not transmitted or stored.</p>
      {mode === "register" && <label>Full name<input autoComplete="name" name="name" required/></label>}
      <label>Email address<input type="email" autoComplete="email" name="email" required/></label>
      {mode !== "reset" && <label>Password<input type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} name="password" minLength={8} required/></label>}
      <button className="button-dark" type="submit">{mode === "register" ? "Create account" : mode === "reset" ? "Send reset instructions" : "Sign in"}</button>
      {message && <p className="customer-status" role="status">{message}</p>}
      <div className="customer-form-links">{mode !== "login" && <Link href="/account/login">Sign in</Link>}{mode !== "register" && <Link href="/account/register">Create account</Link>}{mode !== "reset" && <Link href="/account/reset-password">Forgot password?</Link>}</div>
    </form>
  </PageShell>;
}

export function CheckoutPage() {
  const { cart, subtotal } = useStore();
  const [message, setMessage] = useState("");
  const lines = Object.values(cart);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage("Checkout is not connected to an order or payment service. No details were sent or saved.");
  };
  return <PageShell eyebrow="CHECKOUT PREVIEW" title="Delivery details">
    {!lines.length ? <section className="customer-card customer-empty"><h2>Your bag is empty</h2><Link className="button-dark" href="/collections">Browse collections <span>→</span></Link></section> : <div className="customer-cart-layout"><form className="customer-card customer-form" onSubmit={onSubmit}><p className="customer-notice">Preview only. Checkout is not enabled, so these details will not be transmitted or saved.</p><label>Full name<input autoComplete="name" required/></label><label>Email address<input type="email" autoComplete="email" required/></label><label>Phone number<input type="tel" autoComplete="tel" required/></label><label>Delivery address<textarea autoComplete="street-address" rows={3} required/></label><div className="customer-form-grid"><label>City<input autoComplete="address-level2" required/></label><label>PIN code<input inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" required/></label></div><button className="button-dark" type="submit">Continue to payment preview</button>{message && <p className="customer-status" role="status">{message}</p>}</form><aside className="customer-card customer-summary"><h2>Order summary</h2>{lines.map(({ product, quantity }) => <p key={product.id}><span>{product.title} × {quantity}</span><strong>{money(product.price * quantity)}</strong></p>)}<p className="customer-total"><span>Subtotal</span><strong>{money(subtotal)}</strong></p><Link className="customer-secondary-link" href="/payment">View payment page preview</Link><Link className="customer-secondary-link" href="/cart">Edit bag</Link></aside></div>}
  </PageShell>;
}

export function PaymentPage() {
  return <PageShell eyebrow="PAYMENT" title="Payment options">
    <section className="customer-card customer-empty"><h2>Payments are not connected yet</h2><p>No card, UPI, bank or wallet details are requested or collected on this page. A payment provider must be connected before an order can be paid for.</p><div className="customer-action-row"><Link className="button-dark" href="/checkout">Back to checkout</Link><Link className="button-light" href="/cart">Return to bag</Link></div></section>
  </PageShell>;
}

export function OrdersPage() {
  return <PageShell eyebrow="ORDER HISTORY" title="Your orders"><section className="customer-card customer-empty"><h2>No order history is available</h2><p>Orders cannot be placed or stored by this catalog yet. Once account and order services are connected, your purchases can appear here.</p><Link className="button-dark" href="/collections">Browse the catalog <span>→</span></Link></section></PageShell>;
}

export function OrderTrackingPage() {
  const [message, setMessage] = useState("");
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage("Order lookup is not connected yet. No order or contact information was sent.");
  };
  return <PageShell eyebrow="ORDER STATUS" title="Track an order"><form className="customer-card customer-form" onSubmit={onSubmit}><p className="customer-notice">There is no order-tracking service connected to this catalog. Form details are not transmitted or stored.</p><label>Order number<input required/></label><label>Email or phone used for the order<input required/></label><button className="button-dark" type="submit">Look up order</button>{message && <p className="customer-status" role="status">{message}</p>}</form></PageShell>;
}

export function OrderConfirmationPage() {
  return <PageShell eyebrow="ORDER STATUS" title="No order placed"><section className="customer-card customer-empty"><h2>Online orders are not enabled yet</h2><p>This storefront has not created an order or payment. Your bag is still available in this browser.</p><div className="customer-action-row"><Link className="button-dark" href="/cart">Return to your bag</Link><Link className="button-light" href="/collections">Keep browsing</Link></div></section></PageShell>;
}
