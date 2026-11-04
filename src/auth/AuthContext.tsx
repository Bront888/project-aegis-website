import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, api, onSessionExpired, refreshSession } from '../lib/api';
import { session } from '../lib/session';
import type { LoginResult, User } from './types';

type Status = 'loading' | 'anonymous' | 'authenticated';

interface RegisterInput {
  full_name: string;
  email: string;
  phone_number: string;
  password: string;
}

interface AuthValue {
  status: Status;
  user: User | null;
  login: (email: string, password: string, keepSignedIn: boolean) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(session.hasStoredSession() ? 'loading' : 'anonymous');
  const [user, setUser] = useState<User | null>(null);

  const signOutLocally = useCallback(() => {
    session.clear();
    setUser(null);
    setStatus('anonymous');
  }, []);

  // Restore a saved session: renew the token, then confirm with the server.
  useEffect(() => {
    if (status !== 'loading') return;
    let cancelled = false;
    (async () => {
      const renewed = await refreshSession();
      if (!renewed) return !cancelled && signOutLocally();
      try {
        const me = await api<User>('/users/me');
        if (cancelled) return;
        setUser(me);
        setStatus('authenticated');
      } catch {
        if (!cancelled) signOutLocally();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status, signOutLocally]);

  useEffect(() => onSessionExpired(signOutLocally), [signOutLocally]);

  const login = useCallback<AuthValue['login']>(async (email, password, keepSignedIn) => {
    const res = await api<LoginResult>('/users/login', {
      method: 'POST',
      body: { email: email.trim().toLowerCase(), password },
      auth: false,
    });
    if (res.role === 'admin' || res.requires_2fa || res.mfa_setup_required) {
      session.clear();
      throw new ApiError(403, 'Admin accounts sign in on the OSBRONT admin app.');
    }
    if (!res.access_token || !res.refresh_token) throw new ApiError(500, 'Sign-in did not complete. Try again.');
    session.set(res.access_token, res.refresh_token, keepSignedIn);
    const me = await api<User>('/users/me');
    setUser(me);
    setStatus('authenticated');
    return me;
  }, []);

  const register = useCallback<AuthValue['register']>(
    async (input) => {
      await api<User>('/users/register', {
        method: 'POST',
        body: { ...input, email: input.email.trim().toLowerCase() },
        auth: false,
      });
      return login(input.email, input.password, false);
    },
    [login],
  );

  const reload = useCallback(async () => {
    const me = await api<User>('/users/me');
    setUser(me);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ status, user, login, register, logout: signOutLocally, reload }),
    [status, user, login, register, signOutLocally, reload],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
