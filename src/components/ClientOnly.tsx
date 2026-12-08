'use client';

import { useSyncExternalStore, type ReactNode } from 'react';

const subscribe = () => () => {};

/**
 * The shop was a client-side app: pages read localStorage and `window.matchMedia` while rendering
 * (cart, wishlist, login, phone/desktop layout). Those values do not exist on the server, so the
 * page content is only drawn in the browser – the first server/hydration pass is empty, which
 * means the markup always matches and the UI is exactly what it was before.
 * (After the first load, moving between pages renders instantly – there is no blank flash.)
 */
export default function ClientOnly({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? <>{children}</> : null;
}
