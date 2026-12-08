import { responsive, small } from '../../lib/images';
import type { Ref } from 'react';

interface ProductGalleryProps {
  mainRef: Ref<HTMLDivElement>;
  main: string;
  plain?: boolean;
  gallery: string[];
  activeThumb: number;
  onSelect: (src: string, index: number) => void;
}

export default function ProductGallery({ mainRef, main, plain, gallery, activeThumb, onSelect }: ProductGalleryProps) {
  return (
    <div className="gallery">
      <div className="gallery__main" ref={mainRef}>
        <div className={`gallery__bg ${plain ? 'gallery__bg--plain' : ''}`}>
          <div className="gallery__img">{/* eslint-disable-next-line @next/next/no-img-element */}<img {...responsive(main, '(max-width: 768px) calc(100vw - 32px), 521px')} alt="" fetchPriority="high" decoding="async" /></div>
        </div>
      </div>

      <div className="gallery__thumbs">
        {gallery.map((src, i) => (
          <button
            key={i}
            className={`tile tile--thumb ${i === activeThumb ? 'is-active' : ''}`}
            onClick={() => onSelect(src, i)}
            aria-label={`View image ${i + 1}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={small(src)} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </div>
  );
}
