// Where tokens live.
// - The access token stays in memory only, so a page script or an extension
//   reading storage never finds it.
// - The refresh token is kept in sessionStorage (gone when the tab closes), or
//   in localStorage only when the person ticks "Keep me signed in".
const RT_KEY = 'osb.rt';
const KEEP_KEY = 'osb.keep';

let accessToken: string | null = null;

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback; // storage can be blocked (private mode, policy)
  }
}

export const session = {
  getAccess: () => accessToken,

  getRefresh: (): string | null =>
    safe(() => localStorage.getItem(RT_KEY) ?? sessionStorage.getItem(RT_KEY), null),

  hasStoredSession: (): boolean => session.getRefresh() !== null,

  set(access: string | null, refresh: string | null, keepSignedIn?: boolean) {
    accessToken = access;
    if (refresh === null) return;
    const keep = keepSignedIn ?? safe(() => localStorage.getItem(KEEP_KEY) === '1', false);
    safe(() => {
      localStorage.removeItem(RT_KEY);
      sessionStorage.removeItem(RT_KEY);
      (keep ? localStorage : sessionStorage).setItem(RT_KEY, refresh);
      if (keep) localStorage.setItem(KEEP_KEY, '1');
      else localStorage.removeItem(KEEP_KEY);
    }, undefined);
  },

  clear() {
    accessToken = null;
    safe(() => {
      localStorage.removeItem(RT_KEY);
      localStorage.removeItem(KEEP_KEY);
      sessionStorage.removeItem(RT_KEY);
    }, undefined);
  },
};
