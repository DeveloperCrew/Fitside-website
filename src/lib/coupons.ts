import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, db } from "./firebase";

/** A coupon the customer has applied (money in paise, as stored by the admin). */
export interface AppliedCoupon {
  id: string; // Firestore doc id (used to bump usageCount after the order)
  code: string;
  discountType: "flat" | "percent";
  discountValue: number; // paise when flat, 0-100 when percent
  minPaise: number | null;
  maxPaise: number | null;
}

export type CouponResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

/** "  welcome 50 " -> "WELCOME50" (admin stores codes the same way) */
export const normalizeCode = (v: string): string =>
  v.trim().toUpperCase().replace(/\s+/g, "");

/** Discount in paise for a given subtotal (0 when the order is outside min/max). */
export function discountFor(c: AppliedCoupon, subtotalPaise: number): number {
  if (c.minPaise != null && subtotalPaise < c.minPaise) return 0;
  if (c.maxPaise != null && subtotalPaise > c.maxPaise) return 0;
  const raw =
    c.discountType === "percent"
      ? Math.round((subtotalPaise * c.discountValue) / 100)
      : c.discountValue;
  return Math.max(0, Math.min(raw, subtotalPaise)); // never more than the order
}

const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

/** Looks the code up in Firestore and checks every rule the admin set. */
export async function checkCoupon(
  rawCode: string,
  subtotalPaise: number,
): Promise<CouponResult> {
  const code = normalizeCode(rawCode);
  if (!code) return { ok: false, error: "Enter a discount code" };

  try {
    // the rules need a signed-in user; guests get the same anonymous session
    // that saveOrderToFirestore uses when the order is placed
    if (!auth().currentUser) await signInAnonymously(auth());

    const snap = await getDocs(
      query(
        collection(db(), "coupons"),
        where("code", "==", code),
        where("status", "==", "active"),
        limit(1),
      ),
    );
    if (snap.empty) return { ok: false, error: "Invalid discount code" };

    const d = snap.docs[0];
    const x = d.data();
    const now = Date.now();
    const starts = x.startsAt?.toDate?.()?.getTime() ?? null;
    // The admin's end date is a local-midnight date, so it stays valid all that day.
    const ends = x.expiresAt?.toDate?.()?.getTime() ?? null;

    if (starts !== null && now < starts)
      return { ok: false, error: "This code is not active yet" };
    if (ends !== null && now > ends + 86_400_000)
      return { ok: false, error: "This code has expired" };

    const usageLimit = Number(x.usageLimit ?? 0);
    if (usageLimit > 0 && Number(x.usageCount ?? 0) >= usageLimit)
      return { ok: false, error: "This code has reached its usage limit" };

    const coupon: AppliedCoupon = {
      id: d.id,
      code,
      discountType: x.discountType === "percent" ? "percent" : "flat",
      discountValue: Number(x.discountValue ?? 0),
      minPaise:
        typeof x.minOrderAmountInPaise === "number"
          ? x.minOrderAmountInPaise
          : null,
      maxPaise:
        typeof x.maxOrderAmountInPaise === "number"
          ? x.maxOrderAmountInPaise
          : null,
    };

    if (coupon.minPaise != null && subtotalPaise < coupon.minPaise)
      return {
        ok: false,
        error: `Add ${rupees(coupon.minPaise - subtotalPaise)} more to use this code`,
      };
    if (coupon.maxPaise != null && subtotalPaise > coupon.maxPaise)
      return {
        ok: false,
        error: `This code works on orders up to ${rupees(coupon.maxPaise)}`,
      };

    // per-customer limit: how many of THIS user's orders already used the code
    const perUser = Number(x.perUserLimit ?? 0);
    const uid = auth().currentUser?.uid;
    if (perUser > 0 && uid) {
      const used = await getCountFromServer(
        query(
          collection(db(), "orders"),
          where("userId", "==", uid),
          where("couponCode", "==", code),
        ),
      );
      if (used.data().count >= perUser)
        return { ok: false, error: "You have already used this code" };
    }

    return { ok: true, coupon };
  } catch (err) {
    console.error("Coupon lookup failed:", err);
    return { ok: false, error: "Could not check this code. Try again." };
  }
}
