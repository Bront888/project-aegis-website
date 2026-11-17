// The API host comes from the build environment. Staging is the default so
// a fresh checkout never talks to production by accident.
const STAGING = 'https://osbront-staging-backend.onrender.com';

function resolveBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (!raw) return STAGING;
  try {
    const url = new URL(raw);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol !== 'https:' && !local) return STAGING; // never plain http off-device
    return url.origin;
  } catch {
    return STAGING;
  }
}

export const API_BASE_URL = resolveBaseUrl();
export const IS_STAGING = API_BASE_URL.includes('staging') || API_BASE_URL.includes('localhost');
export const REQUEST_TIMEOUT_MS = 20_000;

/**
 * Pre-launch build (VITE_PRELAUNCH=true): only the waiting list and About us
 * exist. Sign-in, sign-up and ordering are not even routed, so nothing points
 * visitors at features that are closed on the server.
 */
export const PRELAUNCH = (import.meta.env.VITE_PRELAUNCH as string | undefined)?.trim() === 'true';
