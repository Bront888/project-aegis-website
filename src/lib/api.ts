import { API_BASE_URL, REQUEST_TIMEOUT_MS } from './config';
import { session } from './session';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Listener = () => void;
const expiredListeners = new Set<Listener>();
/** Called when the session can no longer be renewed (the app signs out). */
export function onSessionExpired(fn: Listener): () => void {
  expiredListeners.add(fn);
  return () => expiredListeners.delete(fn);
}

/** Turn a FastAPI error body into one readable sentence. */
export function readableError(status: number, body: unknown): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string; loc?: unknown[] };
    const field = Array.isArray(first.loc) ? String(first.loc[first.loc.length - 1]) : '';
    const msg = (first.msg ?? 'Invalid value').replace(/^Value error, /, '');
    return field && field !== 'body' ? `${field.replace(/_/g, ' ')}: ${msg}` : msg;
  }
  if (status === 429) return 'Too many attempts. Wait a few minutes and try again.';
  if (status >= 500) return 'Something went wrong on our side. Try again in a moment.';
  return 'Something went wrong. Try again.';
}

let refreshing: Promise<boolean> | null = null;

/** One refresh at a time: parallel 401s share a single renewal. */
export function refreshSession(): Promise<boolean> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const refresh = session.getRefresh();
    if (!refresh) return false;
    try {
      const res = await fetchWithTimeout('/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refresh }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { access_token: string; refresh_token: string };
      session.set(data.access_token, data.refresh_token);
      return true;
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function fetchWithTimeout(path: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${API_BASE_URL}${path}`, { ...init, signal: init.signal ?? controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Send the bearer token and renew it once on 401. Default true. */
  auth?: boolean;
  signal?: AbortSignal;
}

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, signal } = opts;

  const send = () => {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
    const token = session.getAccess();
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    return fetchWithTimeout(path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal,
    });
  };

  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && auth && session.getRefresh()) {
      if (await refreshSession()) res = await send();
      else {
        session.clear();
        expiredListeners.forEach((fn) => fn());
      }
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw new ApiError(0, 'The request took too long. Check your connection and try again.');
    throw new ApiError(0, 'Cannot reach OSBRONT. Check your connection and try again.');
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }
  if (!res.ok) throw new ApiError(res.status, readableError(res.status, parsed));
  return parsed as T;
}

/**
 * A signed-in file download (e.g. a prescription), kept in memory only.
 * The caller turns it into an object URL and revokes it when done.
 */
export async function apiBlob(path: string): Promise<Blob> {
  const send = () => {
    const token = session.getAccess();
    return fetchWithTimeout(path, { method: 'GET', headers: token ? { Authorization: `Bearer ${token}` } : {} });
  };
  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && session.getRefresh() && (await refreshSession())) res = await send();
  } catch {
    throw new ApiError(0, 'Cannot reach OSBRONT. Check your connection and try again.');
  }
  if (!res.ok) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    throw new ApiError(res.status, readableError(res.status, body));
  }
  return res.blob();
}

/** Message safe to show a person for anything a request can throw. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return 'Something went wrong. Check your connection and try again.';
}
