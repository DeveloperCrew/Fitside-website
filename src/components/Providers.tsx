"use client";

import { useEffect, type ReactNode } from "react";
import { LoginModalProvider } from "../context/LoginModalContext";
import { CartProvider } from "../context/CartContext";
import { ProductsProvider } from "../context/ProductsContext";
import { startAuthSync } from "../lib/auth";

// same nesting as the old main.jsx: login popup > cart > app
export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => startAuthSync(), []); // keep the login in step with Firebase

  return (
    <LoginModalProvider>
      <ProductsProvider>
        <CartProvider>{children}</CartProvider>
      </ProductsProvider>
    </LoginModalProvider>
  );
}
