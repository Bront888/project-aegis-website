import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../ui/Button';
import { Field, FormError } from '../ui/Field';
import { ApiError, errorMessage } from '../lib/api';
import { checkPassword, normalizeNigerianPhone, validEmail } from '../lib/validation';
import { AuthLayout } from './AuthLayout';

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'password', string>>;

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const next: Errors = {};
    const phone = normalizeNigerianPhone(f.phone);
    if (f.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!validEmail(f.email)) next.email = 'Enter a valid email address.';
    if (!phone) next.phone = 'Enter a Nigerian number, like 0803 123 4567.';
    const pw = checkPassword(f.password, f.email);
    if (!pw.ok) next.password = pw.problems[0];
    setErrors(next);
    if (Object.keys(next).length || !phone) return;
    setBusy(true);
    try {
      await register({ full_name: f.name.trim(), email: f.email, phone_number: phone, password: f.password });
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 400 ? 'An account with this email or phone number already exists. Try signing in.' : errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      intro="Order medicine from verified pharmacies. A pharmacist checks every prescription before you pay."
      footer={<>Already have an account? <Link className="font-semibold text-rx underline" to="/login">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field label="Full name" autoComplete="name" value={f.name} onChange={set('name')} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={errors.email} />
        <Field label="Phone number" type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={set('phone')} error={errors.phone} hint="Your rider calls this number." />
        <Field label="Password" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} error={errors.password} hint="At least 8 characters." />
        <Button type="submit" busy={busy} className="w-full">Create account</Button>
      </form>
    </AuthLayout>
  );
}
