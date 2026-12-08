import type { ReactNode } from 'react';
import Link from '../AppLink';
import { loginImage } from '../../data/home';
import { responsive } from '../../lib/images';
import { usePhone } from '../../hooks/useMediaQuery';

// Frame shared by the Login, OTP and Create-Account popups: Close pill, photo + logo on the left, form on the right.
interface AuthShellProps {
  onClose: () => void;
  label: string;
  children: ReactNode;
}

export default function AuthShell({ onClose, label, children }: AuthShellProps) {
  const isPhone = usePhone(); // the photo is hidden on phones, so don't download it
  return (
    <div className="login" role="document" aria-label={label}>
      <button type="button" className="login__close" onClick={onClose} aria-label="Close and continue to the website">
        Close
      </button>
      <div className="login__inner">
        <div className="login__image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!isPhone && <img {...responsive(loginImage, '445px')} alt="" decoding="async" />}
          <Link href="/" className="login__brand" onClick={onClose}>FITSIDE</Link>
        </div>
        {children}
      </div>
    </div>
  );
}
