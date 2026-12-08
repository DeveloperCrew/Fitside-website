import { useState } from 'react';
import AuthShell from './auth/AuthShell';
import LoginForm from './auth/LoginForm';
import RegisterForm from './auth/RegisterForm';
import { usePhone } from '../hooks/useMediaQuery';
import useEscapeKey from '../hooks/useEscapeKey';
import useScrollLock from '../hooks/useScrollLock';
import { authErrorMessage, signIn, signUp } from '../lib/auth';

/**
 * One popup, two screens:
 *   'login'    -> email + password (wrong ones show "Email or password is incorrect")
 *   'register' -> create account (name + email + password); the profile is saved to Firestore
 */
type View = 'login' | 'register';
const LABELS: Record<View, string> = { login: 'Login', register: 'Create account' };

interface LoginModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LoginModal({ onClose, onSuccess }: LoginModalProps) {
  const isPhone = usePhone(); // phones get the bottom-sheet wording from the design
  const [view, setView] = useState<View>('login');

  useEscapeKey(onClose);
  useScrollLock();

  // both resolve to an error message, or '' when signed in
  const done = () => { onClose(); onSuccess?.(); return ''; };

  const login = async (email: string, password: string): Promise<string> => {
    try {
      await signIn(email, password);
      return done();
    } catch (e) {
      return authErrorMessage(e);
    }
  };

  const register = async (form: { name: string; email: string; password: string }): Promise<string> => {
    try {
      await signUp(form);
      return done();
    } catch (e) {
      return authErrorMessage(e);
    }
  };

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__dialog" role="dialog" aria-modal="true" aria-label={LABELS[view]}>
        <AuthShell onClose={onClose} label={LABELS[view]}>
          {view === 'login' && (
            <LoginForm isPhone={isPhone} onLogin={login} onCreateAccount={() => setView('register')} />
          )}
          {view === 'register' && (
            <RegisterForm onSubmit={register} onLogin={() => setView('login')} />
          )}
        </AuthShell>
      </div>
    </div>
  );
}
