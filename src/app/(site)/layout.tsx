import type { ReactNode } from 'react';
import Layout from '@/components/Layout';

// Header + footer around every page except /checkout (which has its own).
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <Layout>{children}</Layout>;
}
