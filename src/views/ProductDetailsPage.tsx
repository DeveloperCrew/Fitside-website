"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "../components/AppLink";
import Breadcrumb from "../components/Breadcrumb";
import ProductGallery from "../components/product/ProductGallery";
import ProductInfo from "../components/product/ProductInfo";
import RelatedProducts from "../components/product/RelatedProducts";
import { useProducts } from "../context/ProductsContext";
import { useCart } from "../context/CartContext";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { add: addItem } = useCart();
  const { getProduct, getRelated, loading } = useProducts();

  const product = getProduct(id);
  const related = product ? getRelated(product.id) : [];

  const [main, setMain] = useState<string | undefined>(undefined);
  const [activeThumb, setActiveThumb] = useState(0);
  const [activeVariant, setActiveVariant] = useState(0);

  // reset when navigating to another product
  useEffect(() => {
    setMain(undefined);
    setActiveThumb(0);
    setActiveVariant(0);
  }, [id]);

  if (loading && !product) return <main className="pd" />;

  if (!product) {
    return (
      <main className="pd">
        <Breadcrumb>
          <Link href="/" className="breadcrumb__muted">
            Home
          </Link>{" "}
          / Product not found
        </Breadcrumb>
      </main>
    );
  }

  return (
    <main className="pd">
      <Breadcrumb>
        <Link href="/" className="breadcrumb__muted">
          Home
        </Link>
        <span className="breadcrumb__muted"> / </span>
        <Link href="/collection" className="breadcrumb__muted">
          Collection
        </Link>
        <span className="breadcrumb__muted"> </span> / Product Details
      </Breadcrumb>

      <div className="pd__wrap">
        <div className="pd__row">
          <ProductGallery
            main={main ?? product.gallery[0]}
            plain={product.plain}
            gallery={product.gallery}
            activeThumb={activeThumb}
            onSelect={(src, i) => {
              setMain(src);
              setActiveThumb(i);
            }}
          />
          <ProductInfo
            product={product}
            activeVariant={activeVariant}
            onVariant={(src, i) => {
              setMain(src);
              setActiveVariant(i);
            }}
            onAddToCart={addItem}
          />
        </div>
        <RelatedProducts products={related} />
      </div>
    </main>
  );
}
