import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Field, FormError } from '../ui/Field';
import { api, errorMessage } from '../lib/api';
import { validEmail } from '../lib/validation';
import { AuthLayout } from './AuthLayout';

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validEmail(email)) return setError('Enter a valid email address.');
    setError(null);
    setBusy(true);
    try {
      await api('/auth/forgot-password', { method: 'POST', body: { email: email.trim().toLowerCase() }, auth: false });
      navigate('/reset-password', { state: { email: email.trim().toLowerCase() } });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      intro="We email a 6-digit code to the address on your account."
      footer={<Link className="font-semibold text-rx underline" to="/login">Back to sign in</Link>}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" busy={busy} className="w-full">Send code</Button>
      </form>
    </AuthLayout>
  );
}
