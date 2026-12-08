"use client";

import { useEffect, useRef, useState } from "react";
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
  const galleryImage = useRef<HTMLDivElement>(null);

  const selectImage = (src: string) => {
    setMain(src);
    const frame = galleryImage.current;
    if (frame && window.matchMedia("(max-width: 768px)").matches && frame.getBoundingClientRect().top < 0) {
      frame.scrollIntoView({ block: "center", behavior: "instant" });
    }
  };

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
            mainRef={galleryImage}
            main={main ?? product.gallery[0]}
            plain={product.plain}
            gallery={product.gallery}
            activeThumb={activeThumb}
            onSelect={(src, i) => {
              selectImage(src);
              setActiveThumb(i);
            }}
          />
          <ProductInfo
            product={product}
            activeVariant={activeVariant}
            onVariant={(src, i) => {
              selectImage(src);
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
