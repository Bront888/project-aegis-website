import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Button, ButtonLink } from '../ui/Button';

export function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const pending = user.role !== 'patient' && user.verification_status === 'pending';
  const rejected = user.role !== 'patient' && user.verification_status === 'rejected';
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Hello, {user.full_name.split(' ')[0]}</h1>
      {pending ? (
        <p className="mt-5 rounded-field border border-label/60 bg-label/15 px-4 py-3">Your {user.role} application is under review. We will email you when it is decided.</p>
      ) : null}
      {rejected ? (
        <p className="mt-5 rounded-field border border-alert/40 bg-alert/8 px-4 py-3">
          Your application was not approved{user.rejection_reason ? `: ${user.rejection_reason}` : '.'}
        </p>
      ) : null}
      <dl className="label-card mt-8 grid gap-4 p-6 sm:grid-cols-2">
        <div><dt className="text-sm text-ink/65">Name</dt><dd className="font-semibold">{user.full_name}</dd></div>
        <div><dt className="text-sm text-ink/65">Email</dt><dd className="break-all font-semibold">{user.email}</dd></div>
        <div><dt className="text-sm text-ink/65">Phone</dt><dd className="font-semibold">{user.phone_number}</dd></div>
        <div><dt className="text-sm text-ink/65">Account type</dt><dd className="font-semibold capitalize">{user.role}</dd></div>
      </dl>
      {user.role === 'pharmacist' && user.verification_status === 'verified' ? (
        <ButtonLink to="/pharmacy" className="mt-6">Go to your pharmacy</ButtonLink>
      ) : user.role === 'courier' && user.verification_status === 'verified' ? (
        <ButtonLink to="/rider" className="mt-6">Go to your deliveries</ButtonLink>
      ) : (
        <p className="mt-6 text-ink/72">Ordering opens soon. Your account is ready for it.</p>
      )}
      <Button variant="quiet" className="mt-6" onClick={() => { logout(); navigate('/', { replace: true }); }}>Sign out</Button>
    </div>
  );
}
