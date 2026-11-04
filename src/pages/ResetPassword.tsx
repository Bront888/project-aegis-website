import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Field, FormError } from '../ui/Field';
import { api, errorMessage } from '../lib/api';
import { checkPassword, validEmail } from '../lib/validation';
import { AuthLayout } from './AuthLayout';

export function ResetPassword() {
  const navigate = useNavigate();
  const initial = (useLocation().state as { email?: string } | null)?.email ?? '';
  const [email, setEmail] = useState(initial);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validEmail(email)) return setError('Enter the email you requested the code for.');
    if (!/^\d{6}$/.test(code.trim())) return setError('The code is 6 digits.');
    const pw = checkPassword(password, email);
    if (!pw.ok) return setError(pw.problems[0]);
    setError(null);
    setBusy(true);
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), code: code.trim(), new_password: password },
        auth: false,
      });
      navigate('/login', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Choose a new password"
      intro="Enter the code from your email, then pick a new password."
      footer={<Link className="font-semibold text-rx underline" to="/forgot-password">Send a new code</Link>}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters." />
        <Button type="submit" busy={busy} className="w-full">Update password</Button>
      </form>
    </AuthLayout>
  );
}
