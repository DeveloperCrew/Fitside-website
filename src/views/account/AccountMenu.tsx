'use client';

import Link from "../../components/AppLink";
import Redirect from "../../components/Redirect";
import { useAccount } from "../../components/account/AccountLayout";
import { LogoutIcon } from "../../components/account/AccountIcons";
import useMediaQuery from "../../hooks/useMediaQuery";

// "My account" menu for phones (Figma 3332:9460).
// Shown at /account on small screens: Profile / Wishlist / My Orders / Saved Address + Logout.
// On desktop /account still goes straight to Profile (the sidebar is already visible there).
export default function AccountMenu() {
  const isPhone = useMediaQuery("(max-width: 960px)");
  const { links, user, askLogout } = useAccount();

  if (!isPhone) return <Redirect to="/account/profile" />;

  return (
    <nav className="acc-menu" aria-label="My account">
      <div className="acc-menu__list">
        {links.map(({ to, label, Icon }) => (
          <Link key={to} href={to} className="account__link">
            <Icon />
            {label}
          </Link>
        ))}
      </div>

      {user && (
        <button
          type="button"
          className="account__link account__link--logout"
          onClick={askLogout}
        >
          <LogoutIcon />
          Logout
        </button>
      )}
    </nav>
  );
}
