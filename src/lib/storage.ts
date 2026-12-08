// Existing browsers may still have data stored under the previous brand.
const legacyStorageKey = (key: string): string | null =>
  key.startsWith("fitside_") ? key.replace(/^fitside_/, "sozokyu_") : null;

// localStorage that never throws (private mode, quota, blocked storage, server-side rendering...).
export const getItem = (key: string): string | null => {
  try {
    const value = localStorage.getItem(key);
    const legacyKey = legacyStorageKey(key);
    return value ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
  } catch {
    return null;
  }
};
export const setItem = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
    const legacyKey = legacyStorageKey(key);
    if (legacyKey) localStorage.removeItem(legacyKey);
  } catch {
    /* storage unavailable */
  }
};
export const removeItem = (key: string): void => {
  try {
    const legacyKey = legacyStorageKey(key);
    if (legacyKey) localStorage.removeItem(legacyKey);
    localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
};

/** parsed JSON, or `fallback` when missing / unreadable */
export const readJSON = <T = unknown>(key: string, fallback: T | null = null): T | null => {
  try {
    return (JSON.parse(getItem(key) as string) as T) || fallback;
  } catch {
    return fallback;
  }
};
/** like readJSON, but always an array */
export const readList = <T = unknown>(key: string): T[] => {
  const v = readJSON<unknown>(key, []);
  return Array.isArray(v) ? (v as T[]) : [];
};
export const writeJSON = (key: string, value: unknown): void => setItem(key, JSON.stringify(value));
