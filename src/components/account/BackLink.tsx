import Link from "../AppLink";
import { ArrowBackIcon } from "./AccountIcons";

// Round back arrow shown on phones (hidden on desktop by CSS). `className` picks the page's own style.
interface BackLinkProps {
  className?: string;
  to?: string;
  label?: string;
}

export default function BackLink({
  className = "orders__back",
  to = "/account",
  label = "Back to my account",
}: BackLinkProps) {
  return (
    <Link href={to} className={className} aria-label={label}>
      <ArrowBackIcon />
    </Link>
  );
}

// Phones only: back arrow + page title
export function MobileHead({ title }: { title: string }) {
  return (
    <div className="acc-mobilehead">
      <BackLink />
      <h1 className="account__title">{title}</h1>
    </div>
  );
}
