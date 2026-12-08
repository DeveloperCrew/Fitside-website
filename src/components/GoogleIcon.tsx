import { GoogleLogo } from "./Icons";

// multicolour "G" artwork: src/assets/icons/google.svg
export default function GoogleIcon({ size = 16 }: { size?: number }) {
  return <GoogleLogo size={size} aria-hidden="true" />;
}
