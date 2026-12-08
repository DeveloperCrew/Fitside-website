'use client';

import { createContext, Fragment, useContext, useEffect, useReducer, useState, type ComponentType, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "../AppLink";
import useNavigate from "../../hooks/useNavigate";
import LogoutPopup from "./LogoutPopup";
import {
  UserIcon,
  FavouriteIcon,
  BasketIcon,
  LocationIcon,
  LogoutIcon,
} from "./AccountIcons";
import { getUser, logout } from "../../lib/auth";
import { useCart } from "../../context/CartContext";
import { useLoginModal } from "../../context/LoginModalContext";
import type { User } from "../../types";

export interface AccountLink {
  to: string;
  label: string;
  Icon: ComponentType<{ color?: string }>;
}

/** what the account pages get from the layout (react-router's Outlet context before) */
export interface AccountContextValue {
  links: AccountLink[];
  user: User | null;
  askLogout: () => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);
export const useAccount = (): AccountContextValue => {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside <AccountLayout>");
  return ctx;
};

const LINKS: AccountLink[] = [
  { to: "/account/profile", label: "Profile", Icon: UserIcon },
  { to: "/account/wishlist", label: "Wishlist", Icon: FavouriteIcon },
  { to: "/account/orders", label: "My Orders", Icon: BasketIcon },
  { to: "/account/addresses", label: "Saved Address", Icon: LocationIcon },
];
// Sidebar + content area shared by every "My account" page (Profile / Wishlist / Orders / Addresses)
export default function AccountLayout({ children }: { children: ReactNode }) {
  const [confirmOut, setConfirmOut] = useState(false);
  const navigate = useNavigate();
  const pathname = usePathname();
  // re-read the signed-in user whenever someone logs in / out
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    window.addEventListener("fitside-auth", refresh);
    return () => window.removeEventListener("fitside-auth", refresh);
  }, []);
  const user = getUser();
  const { clear } = useCart();
  const { openLogin } = useLoginModal();
  const guarded =
    !user &&
    ["profile", "orders", "addresses"].includes(pathname.split("/")[2]); // these pages hold personal data
  const atRoot = /^\/account\/?$/.test(pathname); // phones: the account menu page
  const section = atRoot ? "menu" : pathname.split("/")[2] || "profile"; // account--orders, account--addresses ...

  const onLogout = () => {
    logout();
    clear();
    navigate("/", { replace: true });
  };

  return (
    <main className={`account account--${section}`}>
      <aside className="account__nav">
        {LINKS.map(({ to, label, Icon }) => {
          // same rule as react-router's NavLink: the link and everything below it
          const isActive = pathname === to || pathname.startsWith(`${to}/`);
          return (
            <Link
              key={to}
              href={to}
              className={`account__link${isActive ? " is-active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon color={isActive ? "#ffffff" : undefined} />
              {label}
            </Link>
          );
        })}
        {user && (
          <button
            type="button"
            className="account__link account__link--logout"
            onClick={() => setConfirmOut(true)}
          >
            <LogoutIcon />
            Logout
          </button>
        )}
      </aside>
      <section className="account__body">
        {guarded ? (
          <div className="login-guard">
            <p>Your content will appear here after you log in.</p>
            <button
              type="button"
              className="btn-dark"
              onClick={() => openLogin({ redirectTo: pathname })}
            >
              Log in
            </button>
          </div>
        ) : (
          <AccountContext.Provider
            value={{
              links: LINKS,
              user,
              askLogout: () => setConfirmOut(true),
            }}
          >
            <Fragment key={user?.identifier || "guest"}>{children}</Fragment>
          </AccountContext.Provider>
        )}
      </section>
      {confirmOut && (
        <LogoutPopup
          onCancel={() => setConfirmOut(false)}
          onConfirm={() => {
            setConfirmOut(false);
            onLogout();
          }}
        />
      )}
    </main>
  );
}
