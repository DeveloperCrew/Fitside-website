import useNavigate from "../hooks/useNavigate";
import Pill from "./Pill";
import IconButton from "./IconButton";
import { BagAddIcon, HeartIcon } from "./Icons";
import { responsive } from "../lib/images";
import { inr } from "../lib/format";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../lib/wishlist";
import type { HomeCardProduct, Product } from "../types";

export type CardVariant = "default" | "large" | "home";

interface ProductCardProps {
  product: HomeCardProduct;
  variant?: CardVariant;
  onAdd?: (product: Product) => void;
}

/** variant: 'default' (collection grid) | 'large' (details page – "You might also like") | 'home' (home "Browse" grid: large + heart button) */
export default function ProductCard({ product, variant = "default", onAdd }: ProductCardProps) {
  const navigate = useNavigate();
  const { id, name, description, price, image, plain, bg } = product;
  const open = () => navigate(`/product/${id}`);
  const isHome = variant === "home";
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const liked = has(id);
  // card-level add: pick M when the product has it, otherwise its first size (the details page lets people choose)
  const quickAdd = () => {
    const sizes: string[] = product.availableSizes?.length
      ? product.availableSizes
      : ["M"];
    add(product, sizes.includes("M") ? "M" : sizes[0]);
  };

  return (
    <article
      className={`card ${variant === "large" || isHome ? "card--lg" : ""} ${isHome ? "card--home" : ""}`}
      onClick={open}
      onKeyDown={(e) => e.key === "Enter" && open()}
      role="link"
      tabIndex={0}
    >
      <div
        className={`card__media ${plain ? "card__media--plain" : ""}`}
        style={bg ? { background: bg } : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...responsive(image, "(max-width: 768px) 50vw, 25vw")}
          className="card__cover"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="card__body">
        <div className="card__text">
          <h3>{name}</h3>
          <p>{description}</p>
        </div>
        <div className="card__footer">
          <Pill className="pill--price">₹{inr(price)}</Pill>
          <div className="card__actions">
            <IconButton
              size={32}
              label={liked ? "Remove from wishlist" : "Add to wishlist"}
              onClick={(e) => {
                e.stopPropagation();
                toggle(id);
              }}
            >
              <HeartIcon color={liked ? "#e0245e" : undefined} fill={liked} />
            </IconButton>
            <IconButton
              size={32}
              label="Add to bag"
              onClick={(e) => {
                e.stopPropagation();
                (onAdd || quickAdd)(product);
              }}
            >
              <BagAddIcon />
            </IconButton>
          </div>
        </div>
      </div>
    </article>
  );
}
