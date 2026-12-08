import type { ReactNode } from 'react';

export default function SectionHeading({ title, text }: { title: string; text?: ReactNode }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}
