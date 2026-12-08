import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

export type Navigate = (to: string, options?: { replace?: boolean }) => void;

/**
 * Same idea as react-router's `useNavigate()`.
 * `scroll: false` keeps the page where it is, exactly like the old router did – the site layout
 * scrolls to the top by itself when the path changes (see components/Layout.tsx).
 */
export default function useNavigate(): Navigate {
  const router = useRouter();
  return useCallback<Navigate>(
    (to, options) => {
      if (options?.replace) router.replace(to, { scroll: false });
      else router.push(to, { scroll: false });
    },
    [router],
  );
}
