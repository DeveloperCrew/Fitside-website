/** 1899 -> "1,899" */
export const inr = (n: number | string): string => Number(n).toLocaleString("en-IN");

/** 1899 -> "₹1,899" */
export const rupee = (n: number | string): string => `₹${inr(n)}`;
