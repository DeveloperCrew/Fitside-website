// Wishlist (localStorage). Stores product ids; every component using useWishlist() stays in sync.
import { useCallback, useEffect, useState } from 'react';
import { readList, writeJSON } from './storage';

const KEY = 'fitside_wishlist';
const EVENT = 'fitside:wishlist';

const getWishlist = (): string[] => readList<string>(KEY);
const save = (ids: string[]): void => {
  writeJSON(KEY, ids);
  window.dispatchEvent(new Event(EVENT));
};

export function useWishlist(): {
  ids: string[];
  has: (id: number | string) => boolean;
  toggle: (id: number | string) => void;
} {
  const [ids, setIds] = useState<string[]>(getWishlist);
  useEffect(() => {
    const sync = () => setIds(getWishlist());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  const has = useCallback((id: number | string) => ids.includes(String(id)), [ids]);
  const toggle = useCallback((id: number | string) => {
    const cur = getWishlist();
    const key = String(id);
    save(cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key]);
  }, []);
  return { ids, has, toggle };
}
