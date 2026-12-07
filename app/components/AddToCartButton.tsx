"use client";

import { useState } from "react";
import type catalog from "../../data/product-index.json";
import { useStore } from "../../lib/store-context";

type Product = (typeof catalog)[number];

export default function AddToCartButton({ product, available }: { product: Product; available: boolean }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);
  if (!available) return <button className="button-dark" disabled>Currently unavailable</button>;
  return <div className="commerce-cta">
    <button className="button-dark" onClick={() => { addToCart(product); setAdded(true); }}>{added ? "Added to bag ✓" : "Add to bag +"}</button>
    {added && <a href="/cart">View bag</a>}
  </div>;
}
