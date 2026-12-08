import { useEffect, useState } from 'react';

export default function useMediaQuery(query: string): boolean {
  // (window only exists in the browser – pages that use this are rendered on the client, see <ClientOnly />)
  const [matches, setMatches] = useState<boolean>(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** phones / small tablets – keep in sync with the 768px breakpoint in the CSS */
export const usePhone = (): boolean => useMediaQuery('(max-width: 768px)');

export const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
