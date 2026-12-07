"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import catalog from "../data/product-index.json";

type Product = (typeof catalog)[number];
type CartLine = { product: Product; quantity: number };
type StoreState = {
  cart: Record<string, CartLine>;
  cartCount: number;
  subtotal: number;
  favorites: Set<string>;
  addToCart: (product: Product) => void;
  changeQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleFavorite: (id: string) => void;
};

const cartKey = "booksnow-cart-v1";
const favoritesKey = "booksnow-favorites-v1";
const productById = new Map((catalog as Product[]).map((product) => [product.id, product]));
const StoreContext = createContext<StoreState | null>(null);

function readCart(): Record<string, CartLine> {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(cartKey) || "[]");
    if (!Array.isArray(saved)) return {};
    return Object.fromEntries(saved.flatMap((line: { id?: unknown; quantity?: unknown }) => {
      const product = typeof line.id === "string" ? productById.get(line.id) : undefined;
      const quantity = Number(line.quantity);
      return product && Number.isInteger(quantity) && quantity > 0 && quantity <= 99
        ? [[product.id, { product, quantity }]]
        : [];
    }));
  } catch {
    return {};
  }
}

function readFavorites(): Set<string> {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(favoritesKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string" && productById.has(id)) : []);
  } catch {
    return new Set();
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(readCart());
    setFavorites(readFavorites());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(cartKey, JSON.stringify(Object.values(cart).map(({ product, quantity }) => ({ id: product.id, quantity }))));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) window.localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
  }, [favorites, ready]);

  const addToCart = useCallback((product: Product) => {
    setCart((current) => ({
      ...current,
      [product.id]: { product, quantity: Math.min(99, (current[product.id]?.quantity ?? 0) + 1) },
    }));
  }, []);

  const changeQuantity = useCallback((id: string, delta: number) => {
    setCart((current) => {
      const line = current[id];
      if (!line) return current;
      const quantity = line.quantity + delta;
      if (quantity <= 0) {
        const next = { ...current };
        delete next[id];
        return next;
      }
      return { ...current, [id]: { ...line, quantity: Math.min(99, quantity) } };
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  const clearCart = useCallback(() => setCart({}), []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const value = useMemo(() => {
    const cartCount = Object.values(cart).reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = Object.values(cart).reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    return { cart, cartCount, subtotal, favorites, addToCart, changeQuantity, removeFromCart, clearCart, toggleFavorite };
  }, [cart, favorites, addToCart, changeQuantity, removeFromCart, clearCart, toggleFavorite]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used within StoreProvider");
  return store;
}
