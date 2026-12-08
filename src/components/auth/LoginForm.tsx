import { useRef, useState, type FormEvent } from 'react';
import GoogleIcon from '../GoogleIcon';
import AppleIcon from '../AppleIcon';
import TextField from './TextField';
import AuthHeading from './AuthHeading';
import { validateEmail } from '../../lib/auth';

interface LoginFormProps {
  isPhone: boolean;
  /** resolves to an error message, or '' when the login worked */
  onLogin: (email: string, password: string) => Promise<string>;
  onCreateAccount: () => void;
}

export default function LoginForm({ isPhone, onLogin, onCreateAccount }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const next = {
      email: validateEmail(email) || undefined,
      password: password ? undefined : 'Please enter your password',
    };
    setErrors(next);
    if (next.email) { emailRef.current?.focus(); return; }
    if (next.password) { passwordRef.current?.focus(); return; }
    setBusy(true);
    const serverError = await onLogin(email.trim().toLowerCase(), password);
    setBusy(false);
    if (serverError) setErrors({ form: serverError }); // "Email or password is incorrect"
  };

  return (
    <form className="login__form" onSubmit={submit} noValidate>
      <div className="login__top">
        <div className="login__head">
          <div className="login__intro">
            <AuthHeading isPhone={isPhone} />
            <p>Welcome back! Please enter your details</p>
          </div>
          <TextField
            ref={emailRef}
            label="Email ID"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Enter your email ID"
            value={email}
            error={errors.email}
            onChange={(e) => { setEmail(e.target.value.replace(/\s/g, '')); setErrors({}); }}
          />
          <TextField
            ref={passwordRef}
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={errors.password || errors.form}
            onChange={(e) => { setPassword(e.target.value); setErrors({}); }}
          />
        </div>
        <p className="login__new">
          New User?{' '}
          <button type="button" className="login__create" onClick={onCreateAccount}>Create Account</button>
        </p>
      </div>

      <div className="login__actions">
        <button type="submit" className="login__btn login__btn--dark" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        <p className="login__or">Or</p>
        <button type="button" className="login__btn login__btn--outline"><GoogleIcon /> Sign in with Google</button>
        <button type="button" className="login__btn login__btn--outline"><AppleIcon /> Sign in with Apple</button>
      </div>
    </form>
  );
}
