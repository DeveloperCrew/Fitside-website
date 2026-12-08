import ProductCard, { type CardVariant } from "./ProductCard";
import type { Product } from "../types";

interface ProductGridProps {
  products: Product[];
  onAdd?: (product: Product) => void;
  variant?: CardVariant;
}

export default function ProductGrid({ products, onAdd, variant }: ProductGridProps) {
  return (
    <div className="grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} variant={variant} onAdd={onAdd} />
      ))}
    </div>
  );
}
