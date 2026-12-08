import type { ComponentProps } from 'react';

export default function Pill({ children, className = '', ...rest }: ComponentProps<'span'>) {
  return <span className={`pill ${className}`} {...rest}>{children}</span>;
}
