"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { subscribeProducts } from "../lib/products-live";
import type { Product } from "../types";

interface ProductsValue {
  products: Product[];
  loading: boolean;
  getProduct: (id: string | number) => Product | undefined;
  getRelated: (id: string | number, count?: number) => Product[];
}

const Ctx = createContext<ProductsValue | null>(null);

export const useProducts = (): ProductsValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProducts must be used inside <ProductsProvider>");
  return v;
};

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeProducts(
      (list) => {
        setProducts(list);
        setLoading(false);
      },
      (err) => {
        console.error("Products failed to load:", err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  const value = useMemo<ProductsValue>(
    () => ({
      products,
      loading,
      getProduct: (id) => products.find((p) => String(p.id) === String(id)),
      getRelated: (id, count = 4) => {
        const cur = products.find((p) => String(p.id) === String(id));
        return products
          .filter((p) => String(p.id) !== String(id))
          .sort(
            (a, b) =>
              Number(b.category === cur?.category) -
              Number(a.category === cur?.category),
          )
          .slice(0, count);
      },
    }),
    [products, loading],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
