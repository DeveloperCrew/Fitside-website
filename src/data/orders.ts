import { fmtLong } from "../lib/orders";
import { formatAddress } from "../lib/addresses";
import type { Order, OrderDetails, StepIcon } from "../types";

const STEPS: { icon: StepIcon; label: string; dateField: "placedAt" | "packedAt" | "dispatchDate" | "deliveredDate" }[] = [
  { icon: "bag", label: "Order placed", dateField: "placedAt" },
  { icon: "package", label: "Packed", dateField: "packedAt" },
  { icon: "truck", label: "Dispatched", dateField: "dispatchDate" },
  { icon: "delivered", label: "Delivered", dateField: "deliveredDate" },
];

/** everything the Order Details page shows, built from a placed order */
export function detailsFor(order: Order): OrderDetails {
  const subtotal = order.items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const address = order.address
    ? {
        name: order.address.name,
        address: formatAddress(order.address),
        phone: `+91 ${order.address.phone}`,
      }
    : null;
  return {
    paymentMode: order.paymentMethod === "cod" ? "Cash on Delivery"
      : order.paymentMethod === "upi" ? "UPI"
      : order.paymentMethod === "card" ? "Card"
      : order.paymentMethod === "qr" ? "QR" : "Unknown",
    placed: fmtLong(order.placedAt),
    itemCount: `${order.count} item${order.count === 1 ? "" : "s"}`,
    status: order.status,
    orderId: `#${order.id.replace(/^#/, "")}`,
    steps: STEPS.map((s) => ({
      icon: s.icon,
      label: s.label,
      date: order[s.dateField] ? fmtLong(order[s.dateField]!) : "",
    })),
    address,
    items: order.items.map((it) => ({
      name: it.name,
      sku: it.sku,
      variant: `${it.size} / ${it.color}`,
      qty: it.qty,
      price: it.price,
      thumb: it.thumb.src,
    })),
    discount: order.discount ?? 0,
    delivery: order.delivery ?? 0,
    subtotal: order.subtotal ?? subtotal,
    total: order.total,
  };
}
