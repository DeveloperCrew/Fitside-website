'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import useNavigate from '../hooks/useNavigate';
import LoginModal from '../components/LoginModal';
import { getUser, hasSeenPrompt, markPromptSeen } from '../lib/auth';

interface OpenLoginOptions {
  redirectTo?: string;
}

interface LoginModalContextValue {
  openLogin: (opts?: OpenLoginOptions) => void;
}

const LoginModalContext = createContext<LoginModalContextValue>({ openLogin: () => {} });
export const useLoginModal = (): LoginModalContextValue => useContext(LoginModalContext);

export function LoginModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  // open automatically on the very first visit (until closed / logged in once).
  // localStorage is only readable in the browser, so this runs right after the first render.
  useEffect(() => {
    if (!hasSeenPrompt() && !getUser()) setOpen(true);
  }, []);

  const navigate = useNavigate();
  const after = useRef<string | null>(null); // where to go once the person has logged in (e.g. their profile)

  // openLogin({ redirectTo: '/account/profile' }) -> after a successful login the person lands there
  const openLogin = useCallback((opts?: OpenLoginOptions) => { after.current = opts?.redirectTo || null; setOpen(true); }, []);
  const onSuccess = useCallback(() => { if (after.current) navigate(after.current); after.current = null; }, [navigate]);
  const closeLogin = useCallback(() => { markPromptSeen(); setOpen(false); }, []);

  return (
    <LoginModalContext.Provider value={{ openLogin }}>
      {children}
      {open && <LoginModal onClose={closeLogin} onSuccess={onSuccess} />}
    </LoginModalContext.Provider>
  );
}
