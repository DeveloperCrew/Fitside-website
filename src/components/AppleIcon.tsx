import { AppleLogo } from "./Icons";

// artwork: src/assets/icons/apple.svg
export default function AppleIcon({ size = 16 }: { size?: number }) {
  return <AppleLogo size={size} aria-hidden="true" />;
}
