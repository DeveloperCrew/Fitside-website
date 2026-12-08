import type { CSSProperties } from "react";

export type Category = "Shirt" | "T-Shirt" | "Hoodie" | "Jacket";
export type Gender = "Men" | "Women";
export type ProductColor = "Black" | "Red" | "Green" | "Beige" | "Multi";

/** `[width, height]` in px */
export type Box = [number, number];

export interface ProductMobile {
  box: Box;
  imgStyle: CSSProperties;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  /** shown on the cards */
  price: number;
  /** shown on the details page */
  detailPrice: number;
  tag: string;
  longDescription: string;
  details: [string, string][];
  image: string;
  box: Box;
  imgStyle: CSSProperties;
  gallery: string[];
  variants: string[];
  category: Category;
  gender: Gender;
  color: ProductColor;
  availableSizes: string[];
  popularity: number;
  isNew: boolean;
  isBest: boolean;
  onSale: boolean;
  plain?: boolean;
  bg?: string;
  mobile?: ProductMobile;
  relatedIds?: string[];
  inStock?: boolean;
  stockQuantity?: number;
  mrp?: number;
}

/** product + the card layout the home grid adds on top of it */
export type HomeCardProduct = Product & Partial<HomeCardLayout>;

export interface HomeCardLayout {
  box: Box;
  imgStyle: CSSProperties;
  plain: boolean;
  bg: string | undefined;
}

export interface FilterOption {
  label: string;
}

export interface PriceRange {
  key: string;
  label: string;
  min: number;
  max: number;
}

export type SortKey = "latest" | "popular" | "price_asc" | "price_desc";
export type ViewKey = "all" | "new" | "best" | "sale";

export interface CollectionFilters {
  view: string;
  gender: string;
  query: string;
  sort: string;
  category: string[];
  color: string[];
  size: string[];
  price: string[];
}

export interface FilterCounts {
  category: Record<string, number>;
  color: Record<string, number>;
  size: Record<string, number>;
  price: Record<string, number>;
}

export interface CartItem {
  key: string;
  id: string;
  name: string;
  size: string;
  price: number;
  image: string;
  color: string;
  qty: number;
}

export interface CartToastData {
  id: number;
  name: string;
  image: string;
  size: string;
}

export interface User {
  identifier: string;
  name?: string;
  email?: string;
  phone?: string;
}

/** a saved address (Account > Saved Address) */
export interface Address {
  id: string;
  name: string;
  phone: string;
  line: string;
  city: string;
  state?: string;
  country?: string;
  pincode: string;
  isDefault?: boolean;
}

/** snapshot of the delivery address stored with an order */
export interface OrderAddress {
  name: string;
  phone: string;
  line: string;
  city: string;
  pincode: string;
}

export interface OrderThumb {
  src: string;
  w: number;
  h: number;
  crop?: CSSProperties;
}

export interface OrderItem {
  sku: string;
  name: string;
  qty: number;
  price: number;
  size: string;
  color: string;
  thumb: OrderThumb;
}

export type OrderStatus = "pending" | "confirmed" | "packing" | "shipped" | "completed" | "cancelled" | "returned";

export interface Order {
  key: string;
  id: string;
  placedAt: string;
  eta: string;
  etaISO: string;
  status: OrderStatus;
  address: OrderAddress | null;
  total: number;
  count: number;
  items: OrderItem[];
  paymentMethod?: string;
  paymentStatus?: string;
  trackingNumber?: string;
  carrier?: string;
  packedAt?: string;
  dispatchDate?: string;
  deliveredDate?: string;
  subtotal?: number;
  discount?: number;
  delivery?: number;
}

export type StepIcon = "bag" | "package" | "truck" | "delivered";

export interface OrderDetails {
  paymentMode: string;
  placed: string;
  itemCount: string;
  status: OrderStatus;
  orderId: string;
  steps: { icon: StepIcon; label: string; date: string }[];
  address: { name: string; address: string; phone: string } | null;
  items: {
    name: string;
    sku: string;
    variant: string;
    qty: number;
    price: number;
    thumb: string;
  }[];
  discount: number;
  delivery: number;
  subtotal: number;
  total: number;
}

/** one card of the "new products are coming" stack on the home page */
export interface StackCard {
  w: number;
  h?: number;
  img?: number;
  top: number;
  opacity: number;
  src: string;
  crop: CSSProperties | null;
}

export interface StripItem {
  src: string;
  style?: CSSProperties;
}

// ---- backend (optional) ----
export interface ProductsResponse {
  items: Product[];
}
export type ProductDetail = Product & { related?: Product[] };
export interface PincodeResult {
  cashOnDelivery?: boolean;
  estimatedLabel: string;
  approximate?: boolean;
}
