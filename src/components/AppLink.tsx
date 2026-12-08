'use client';

import type { ComponentProps } from 'react';
import NextLink from 'next/link';

/**
 * <Link> that behaves like the old react-router <Link>: it does not scroll the page by itself
 * (the site layout scrolls to the top when the path changes).
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink scroll={false} {...props} />;
}
