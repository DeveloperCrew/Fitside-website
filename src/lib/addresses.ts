import { readList, writeJSON } from "./storage";
import type { Address } from "../types";

// Saved addresses (localStorage). Replace with API calls when the backend has an addresses endpoint.
const KEY = "fitside_addresses";

export const STATES: string[] = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
];

export const getAddresses = (): Address[] => readList<Address>(KEY);
export const saveAddresses = (list: Address[]): void => writeJSON(KEY, list);
export const getDefaultAddress = (): Address | null => {
  const l = getAddresses();
  return l.find((a) => a.isDefault) || l[0] || null;
};
export const formatAddress = (a: Pick<Address, "line" | "city" | "pincode">): string => `${a.line}, ${a.city} - ${a.pincode}`;
const norm = (v: unknown): string =>
  String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
type AddressFields = Pick<Address, "name" | "phone" | "line" | "city" | "pincode">;
const sameAddress = (a: AddressFields, b: AddressFields): boolean =>
  (["name", "phone", "line", "city", "pincode"] as const).every(
    (k) => norm(a[k]) === norm(b[k]),
  );

/** Saves an address typed at checkout unless the same one is already saved.
 *  First saved address becomes the default. Never throws, so it can't stop an order. */
export function saveAddressIfNew(address: Omit<Address, "id" | "isDefault">): boolean {
  try {
    const list = getAddresses();
    if (list.some((a) => sameAddress(a, address))) return false;
    saveAddresses([
      ...list,
      { ...address, id: `a${Date.now()}`, isDefault: list.length === 0 },
    ]);
    return true;
  } catch {
    return false;
  }
}
