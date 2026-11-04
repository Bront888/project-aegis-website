import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Skeleton, LoadingRegion } from '../ui/Skeleton';

export function PageSkeleton() {
  return (
    <LoadingRegion label="Loading your account">
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-16 sm:px-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="mt-8 h-40 w-full rounded-[22px]" />
      </div>
    </LoadingRegion>
  );
}

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <PageSkeleton />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Keep signed-in people away from the sign-in and sign-up pages. */
export function GuestOnly() {
  const { status } = useAuth();
  if (status === 'loading') return <PageSkeleton />;
  if (status === 'authenticated') return <Navigate to="/account" replace />;
  return <Outlet />;
}
