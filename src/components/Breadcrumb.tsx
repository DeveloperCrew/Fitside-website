import type { ReactNode } from 'react';

export default function Breadcrumb({ children }: { children: ReactNode }) {
  return <p className="breadcrumb">{children}</p>;
}
