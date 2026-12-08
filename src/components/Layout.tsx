'use client';

import { Suspense, useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import ClientOnly from './ClientOnly';

// The shop reads localStorage / matchMedia while rendering (cart badge, login state, phone layout...),
// so – like the old single-page app – the whole page is drawn in the browser (see <ClientOnly />).
export default function Layout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <Suspense fallback={null}>
      <ClientOnly>
        <div className="page">
          <Header />
          <div className="frame">{children}</div>
          <Footer />
        </div>
      </ClientOnly>
    </Suspense>
  );
}
