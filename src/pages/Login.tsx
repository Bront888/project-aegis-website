import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../ui/Button';
import { Field, FormError } from '../ui/Field';
import { errorMessage } from '../lib/api';
import { validEmail } from '../lib/validation';
import { AuthLayout } from './AuthLayout';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keep, setKeep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    if (!validEmail(email)) return setEmailError('Enter the email you signed up with.');
    setEmailError(null);
    setBusy(true);
    try {
      await login(email, password, keep);
      navigate(from && from.startsWith('/') ? from : '/account', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      intro="Sign in to track your orders and prescriptions."
      footer={<>New to OSBRONT? <Link className="font-semibold text-rx underline" to="/register">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailError} />
        <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="h-5 w-5 accent-rx" />
          Keep me signed in on this device
        </label>
        <Button type="submit" busy={busy} className="w-full">Sign in</Button>
        <p className="text-sm"><Link className="font-semibold text-rx underline" to="/forgot-password">Forgot your password?</Link></p>
      </form>
    </AuthLayout>
  );
}
