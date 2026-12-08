import type { CartItem, OrderAddress } from "../types";
import { signInAnonymously } from "firebase/auth";
import { auth } from "./firebase";

export const fmtLong = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

export class CheckoutError extends Error {}

let pending: { key: string; requestId: string } | undefined;

export async function saveOrderToFirestore(
  lines: CartItem[],
  address: OrderAddress,
  payment: string,
  extra: { contact?: string; state?: string },
  couponId: string | null,
): Promise<string> {
  const firebaseAuth = auth();
  await firebaseAuth.authStateReady();
  const user = firebaseAuth.currentUser ?? (await signInAnonymously(firebaseAuth)).user;
  const payload = {
    lines: lines.map(({ id, qty, size, color }) => ({ id: String(id), quantity: qty, size, color })),
    address,
    payment,
    ...extra,
    couponId,
  };
  const key = JSON.stringify([user.uid, payload]);
  if (pending?.key !== key) pending = { key, requestId: crypto.randomUUID() };
  const { requestId } = pending;
  const response = await fetch("/api/checkout", {
    method: "POST",
    headers: { Authorization: `Bearer ${await user.getIdToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, requestId }),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || typeof result?.id !== "string") {
    throw new CheckoutError(
      typeof result?.error === "string" ? result.error : "Could not place your order. Please try again.",
    );
  }
  if (pending?.requestId === requestId) pending = undefined;
  return result.id;
}
