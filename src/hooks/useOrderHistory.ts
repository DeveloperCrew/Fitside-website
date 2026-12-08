"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, query, where, type DocumentData } from "firebase/firestore";
import type { Order, OrderStatus } from "../types";
import { auth, db } from "../lib/firebase";

type History = { orders: Order[]; loading: boolean; error: string | null };

function mapOrder(key: string, data: DocumentData): Order {
  const placed = data.placedAt?.toDate?.() ?? data.createdAt?.toDate?.() ?? new Date(0);
  const delivery = data.expectedDelivery?.toDate?.() ??
    (typeof data.expectedDelivery === "string" ? new Date(data.expectedDelivery) : null);
  const shipping = data.shippingAddress;
  const items: Order["items"] = (Array.isArray(data.products) ? data.products : []).map((item) => ({
    sku: item.sku ?? "",
    name: item.name ?? "",
    qty: item.quantity ?? 0,
    price: (item.priceInPaise ?? 0) / 100,
    size: item.size ?? "",
    color: item.color ?? "",
    thumb: { src: item.image ?? "", w: 146, h: 219 },
  }));
  const statuses: Record<string, OrderStatus> = {
    confirmed: "confirmed", packing: "packing",
    "on-delivery": "shipped", shipped: "shipped", delivered: "completed", completed: "completed",
    cancelled: "cancelled", returned: "returned",
  };
  const status = Object.hasOwn(statuses, data.status) ? statuses[data.status] : "pending";
  const eta = delivery && Number.isFinite(delivery.getTime()) ? delivery : null;
  return {
    key, id: data.orderNumber ?? key, placedAt: placed.toISOString(),
    eta: eta?.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) ?? "Pending",
    etaISO: eta?.toISOString() ?? "",
    status,
    address: shipping ? {
      name: [shipping.firstName, shipping.lastName].filter(Boolean).join(" "),
      phone: shipping.phone ?? "",
      line: [shipping.building, shipping.street, shipping.address2].filter(Boolean).join(", "),
      city: shipping.city ?? "",
      pincode: shipping.pincode ?? "",
    } : null,
    paymentMethod: data.paymentMethod,
    paymentStatus: data.paymentStatus,
    trackingNumber: data.trackingNumber || undefined,
    carrier: data.shippingMethod || undefined,
    packedAt: data.packedAt?.toDate?.()?.toISOString(),
    dispatchDate: data.dispatchDate || undefined,
    deliveredDate: data.deliveredDate || undefined,
    subtotal: typeof data.subtotalInPaise === "number" ? data.subtotalInPaise / 100 : undefined,
    discount: ((data.discountInPaise ?? 0) + (data.couponInPaise ?? 0)) / 100,
    delivery: (data.shippingCostInPaise ?? 0) / 100,
    total: (data.totalInPaise ?? 0) / 100,
    count: items.reduce((sum, item) => sum + item.qty, 0),
    items,
  };
}

export function useOrderHistory() {
  const [history, setHistory] = useState<History>({ orders: [], loading: true, error: null });

  useEffect(() => {
    let unsubscribeOrders: (() => void) | undefined;
    const unsubscribeAuth = onAuthStateChanged(auth(), (user) => {
      unsubscribeOrders?.();
      setHistory({ orders: [], loading: Boolean(user), error: null });
      if (!user) return;
      const orders = query(collection(db(), "orders"), where("userId", "==", user.uid));
      unsubscribeOrders = onSnapshot(orders, (snapshot) => {
        const rows = snapshot.docs.map((entry) => mapOrder(entry.id, entry.data()));
        rows.sort((a, b) => b.placedAt.localeCompare(a.placedAt));
        setHistory({ orders: rows, loading: false, error: null });
      }, () => {
        setHistory({ orders: [], loading: false, error: "Could not load your orders." });
      });
    });
    return () => {
      unsubscribeAuth();
      unsubscribeOrders?.();
    };
  }, []);

  return history;
}
