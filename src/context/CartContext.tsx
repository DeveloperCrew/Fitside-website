"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useProducts } from "./ProductsContext";
import CartToast from "../components/CartToast";
import CartDrawer from "../components/CartDrawer";
import { api, hasShopApi } from "../api/client";
import { readList, writeJSON } from "../lib/storage";
import type { CartItem, CartToastData, Product } from "../types";

const KEY = "fitside_cart";

export interface CartContextValue {
  items: CartItem[];
  add: (product: Product, size: string) => void;
  setQty: (key: string, qty: number) => void;
  availableStock: (id: string) => number | null;
  stockNotice: string;
  remove: (key: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  open: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
};

function quantityInCart(items: CartItem[], id: string) {
  return items.reduce((total, item) => total + (item.id === id ? item.qty : 0), 0);
}

const load = (): CartItem[] => readList<CartItem>(KEY);

export function CartProvider({ children }: { children: ReactNode }) {
  // The cart lives in localStorage, which the server can't see: start empty (same as the server render),
  // then load the saved cart right after the page is shown.
  const { getProduct, loading } = useProducts();
  const [stockNotice, setStockNotice] = useState("");
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<CartToastData | null>(null);

  useEffect(() => {
    setItems(load());
    setReady(true);
  }, []);

  // hide the toast after 2.5s (adding another item restarts the timer)
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // (not before the saved cart has been loaded, or an empty cart would overwrite it)
  useEffect(() => {
    if (ready) writeJSON(KEY, items);
  }, [items, ready]);

  const availableStock = useCallback((id: string) => {
    const product = getProduct(id);
    if (!product && loading) return null;
    return product?.inStock ? product.stockQuantity ?? 0 : 0;
  }, [getProduct, loading]);

  const add = useCallback((product: Product, size: string) => {
    const stock = availableStock(product.id);
    if (stock === null || quantityInCart(items, product.id) >= stock) {
      setStockNotice(stock === null
        ? "Checking available stock. Try again in a moment."
        : stock === 0 ? `${product.name} is out of stock.`
        : `Only ${stock} in stock for ${product.name}.`);
      setOpen(true);
      return;
    }
    setStockNotice("");
    const key = `${product.id}-${size}`;
    setItems((cur) => {
      if (quantityInCart(cur, product.id) >= stock) return cur;
      const hit = cur.find((i) => i.key === key);
      if (hit)
        return cur.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      return [
        ...cur,
        {
          key,
          id: product.id,
          name: product.name,
          size,
          price: product.detailPrice,
          image: product.image,
          color: product.color || "White",
          qty: 1,
        },
      ];
    });
    setToast({
      id: Date.now(),
      name: product.name,
      image: product.image,
      size,
    });
    if (hasShopApi) {
      void api.addToCart(product.id, size).catch(() => { /* local cart is already saved */ });
    }
  }, [availableStock, items]);

  const setQty = useCallback((key: string, qty: number) => {
    setStockNotice("");
    setItems((current) => {
      const item = current.find((entry) => entry.key === key);
      if (!item) return current;

      const next = Math.max(1, qty);
      const stock = availableStock(item.id);
      const total = quantityInCart(current, item.id) - item.qty + next;
      if (next > item.qty && (stock === null || total > stock)) return current;
      return current.map((entry) => entry.key === key ? { ...entry, qty: next } : entry);
    });
  }, [availableStock]);
  const remove = useCallback(
    (key: string) => setItems((cur) => cur.filter((i) => i.key !== key)),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      add,
      setQty,
      availableStock,
      stockNotice,
      remove,
      clear,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
      open,
      openCart: () => setOpen(true),
      closeCart: () => {
        setStockNotice("");
        setOpen(false);
      },
    }),
    [items, add, setQty, availableStock, stockNotice, remove, clear, open],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
      <CartToast
        toast={toast}
        onClose={() => {
          setToast(null);
        }}
        onView={() => {
          setToast(null);
          setOpen(true);
        }}
      />
    </CartContext.Provider>
  );
}
