import {
  collection,
  onSnapshot,
  query,
  where,
  type DocumentData,
} from "firebase/firestore";
import type { CSSProperties } from "react";
import { db } from "./firebase";
import { cloudinaryUrl } from "./cloudinary";
import type { Category, Product } from "../types";

const CATEGORY: Record<string, Category> = {
  "t-shirts": "T-Shirt",
  shirts: "Shirt",
  hoodies: "Hoodie",
  sweatshirts: "Hoodie",
  jackets: "Jacket",
};

const cover: CSSProperties = {
  left: 0,
  top: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

function toProduct(id: string, d: DocumentData): Product {
  const price = Math.round((d.priceInPaise ?? 0) / 100);
  const mrp = Math.round((d.basePriceInPaise ?? d.priceInPaise ?? 0) / 100);
  const image = cloudinaryUrl(d.image);
  const gallery: string[] = (d.gallery?.length ? d.gallery : [d.image]).map(
    (g: string) => cloudinaryUrl(g),
  );
  const category = CATEGORY[d.category] ?? "Shirt";
  const stock = d.stockQuantity;
  const stockQuantity = Number.isSafeInteger(stock) ? Math.max(0, stock) : 0;

  const details: [string, string][] = [];
  if (d.material?.length) details.push(["Material:", d.material.join(", ")]);
  if (d.fit) details.push(["Fit:", d.fit]);
  (d.specification ?? []).forEach((s: string, i: number) =>
    details.push([`${i + 1}.`, s]),
  );

  return {
    id,
    name: d.name ?? "",
    description: d.description ?? "",
    price,
    detailPrice: price,
    mrp,
    tag: category,
    longDescription: d.description ?? "",
    details,
    image,
    box: [165, 220],
    imgStyle: cover,
    gallery,
    variants: gallery,
    category,
    gender: d.gender === "Women" || d.gender === "women" ? "Women" : "Men",
    color: d.colors?.[0]?.name ?? "Multi",
    availableSizes: d.sizes ?? [],
    popularity: d.totalSold ?? 0,
    isNew: d.tag === "new-arrival",
    isBest: d.tag === "best-seller",
    onSale: d.tag === "offer" || d.specialPriceInPaise != null,
    inStock: d.inStock !== false && stockQuantity > 0,
    stockQuantity,
  };
}

/** live: calls onData again every time the dashboard changes anything */
export function subscribeProducts(
  onData: (p: Product[]) => void,
  onError: (e: Error) => void,
) {
  const q = query(
    collection(db(), "products"),
    where("status", "==", "active"),
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((s) => ({ id: s.id, d: s.data() }));
      rows.sort(
        (a, b) =>
          (b.d.createdAt?.toMillis?.() ?? 0) -
          (a.d.createdAt?.toMillis?.() ?? 0),
      );
      onData(rows.map((r) => toProduct(r.id, r.d)));
    },
    onError,
  );
}
