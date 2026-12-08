"use client";

import Link from "../../components/AppLink";
import ProductGrid from "../../components/ProductGrid";
import { MobileHead } from "../../components/account/BackLink";
import { useWishlist } from "../../lib/wishlist";
import { useProducts } from "../../context/ProductsContext";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const { products } = useProducts();

  // only show wishlist items that still exist in the live catalogue
  const list = products.filter((p) => ids.includes(String(p.id)));

  return (
    <div className="addr">
      {/* phones only: back arrow + title (the pill row is hidden on phones) */}
      <MobileHead title="Wishlist" />

      {list.length > 0 && (
        <h1 className="account__title page-title acc-desktop-title">
          Wishlist
        </h1>
      )}
      {list.length === 0 ? (
        <div className="login-guard">
          <p>
            Your wishlist is empty. Tap the heart on any product to save it.
          </p>
          <Link href="/collection" className="btn-dark">
            Browse the collection
          </Link>
        </div>
      ) : (
        <ProductGrid products={list} />
      )}
    </div>
  );
}
