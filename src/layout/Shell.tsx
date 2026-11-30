import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Logo } from '../ui/Logo';
import { ButtonLink } from '../ui/Button';
import { IS_STAGING, PRELAUNCH } from '../lib/config';

function PrelaunchHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/92 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          <NavLink to="/about" className={({ isActive }) =>
            `rounded-full px-3 py-2 text-sm font-semibold hover:bg-ink/6 sm:px-4 ${isActive ? 'bg-ink/6' : ''}`}>
            About us
          </NavLink>
          <ButtonLink to="/waitlist" className="min-h-10 whitespace-nowrap px-4 text-sm">
            <span className="sm:hidden">Join</span>
            <span className="hidden sm:inline">Join the waiting list</span>
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}

function Header() {
  const { status, user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/92 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          {user?.role !== 'pharmacist' && user?.role !== 'courier' ? (
            <NavLink
              to="/shop"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-semibold hover:bg-ink/6 sm:px-4 ${isActive ? 'bg-ink/6' : ''}`
              }
            >
              Order
            </NavLink>
          ) : null}
          {status === 'authenticated' && user?.role === 'patient' ? (
            <NavLink to="/orders" className={({ isActive }) =>
              `hidden rounded-full px-4 py-2 text-sm font-semibold hover:bg-ink/6 sm:inline-block ${isActive ? 'bg-ink/6' : ''}`}>
              My orders
            </NavLink>
          ) : null}
          {status === 'authenticated' && user?.role === 'pharmacist' && user.verification_status === 'verified' ? (
            <NavLink to="/pharmacy" className={({ isActive }) =>
              `rounded-full px-3 py-2 text-sm font-semibold hover:bg-ink/6 sm:px-4 ${isActive ? 'bg-ink/6' : ''}`}>
              Pharmacy
            </NavLink>
          ) : null}
          {status === 'authenticated' && user?.role === 'courier' && user.verification_status === 'verified' ? (
            <NavLink to="/rider" className={({ isActive }) =>
              `rounded-full px-3 py-2 text-sm font-semibold hover:bg-ink/6 sm:px-4 ${isActive ? 'bg-ink/6' : ''}`}>
              Deliveries
            </NavLink>
          ) : null}
          <NavLink
            to="/how-it-works"
            className={({ isActive }) =>
              `hidden rounded-full px-4 py-2 text-sm font-semibold hover:bg-ink/6 sm:inline-block ${isActive ? 'bg-ink/6' : ''}`
            }
          >
            How it works
          </NavLink>
          {status === 'authenticated' && user ? (
            <ButtonLink to="/account" variant="quiet" className="min-h-10 px-4 text-sm">
              {user.full_name.split(' ')[0]}
            </ButtonLink>
          ) : status === 'loading' ? (
            <div aria-hidden="true" className="skeleton h-10 w-28 rounded-full" />
          ) : (
            <>
              <Link to="/login" className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold hover:bg-ink/6 sm:px-4">
                Sign in
              </Link>
              <ButtonLink to="/register" className="min-h-10 whitespace-nowrap px-4 text-sm">
                <span className="sm:hidden">Sign up</span>
                <span className="hidden sm:inline">Create account</span>
              </ButtonLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  if (PRELAUNCH) {
    return (
      <footer className="mt-auto bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <Logo className="[&_span]:text-white" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/72">
              Medicines from pharmacies in your town, delivered to your door. Coming soon.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
            <Link className="text-white/80 hover:text-white" to="/about">About us</Link>
            <Link className="text-white/80 hover:text-white" to="/waitlist">Waiting list</Link>
          </nav>
        </div>
      </footer>
    );
  }
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="[&_span]:text-white" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/72">
            Medicine from verified pharmacies, checked by a pharmacist, delivered to your door.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link className="text-white/80 hover:text-white" to="/how-it-works">How it works</Link>
          <Link className="text-white/80 hover:text-white" to="/about">About us</Link>
          <Link className="text-white/80 hover:text-white" to="/waitlist">Waiting list</Link>
          <Link className="text-white/80 hover:text-white" to="/login">Sign in</Link>
          <Link className="text-white/80 hover:text-white" to="/register">Create account</Link>
        </nav>
        <p className="text-sm leading-relaxed text-white/60">
          OSBRONT connects you to pharmacies. Medicines are dispensed by pharmacies that OSBRONT has verified.
        </p>
      </div>
    </footer>
  );
}

export function Shell() {
  const { pathname } = useLocation();
  // Braces matter: newer browsers return a Promise from scrollTo, and React
  // would treat a returned value as the effect's clean-up function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      {IS_STAGING ? (
        <p className="bg-label px-4 py-1.5 text-center text-xs font-semibold text-ink">
          Test version. Orders and accounts here are not real.
        </p>
      ) : null}
      {PRELAUNCH ? <PrelaunchHeader /> : <Header />}
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
