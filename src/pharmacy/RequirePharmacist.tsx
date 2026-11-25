import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { PageSkeleton } from '../auth/RequireAuth';

/** Verified pharmacists only. Others go to their account page, which explains their status. */
export function RequirePharmacist() {
  const { status, user } = useAuth();
  if (status === 'loading') return <PageSkeleton />;
  if (!user || user.role !== 'pharmacist' || user.verification_status !== 'verified') {
    return <Navigate to="/account" replace />;
  }
  return <Outlet />;
}
