import { api, ApiError } from '../api';
import { session } from '../session';

afterEach(() => { vi.restoreAllMocks(); session.clear(); });

function res(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

it('refreshes once for many parallel 401s, then retries', async () => {
  session.set('old', 'refresh-1', false);
  let refreshCalls = 0;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith('/auth/refresh')) {
      refreshCalls++;
      return res(200, { access_token: 'new', refresh_token: 'refresh-2' });
    }
    const auth = new Headers(init?.headers).get('Authorization');
    return auth === 'Bearer new' ? res(200, { ok: true }) : res(401, { detail: 'expired' });
  });
  const results = await Promise.all([api('/a'), api('/b'), api('/c')]);
  expect(results).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
  expect(refreshCalls).toBe(1);
});

it('surfaces server messages', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => res(400, { detail: 'Invalid or expired code' }));
  await expect(api('/x', { auth: false })).rejects.toMatchObject({ message: 'Invalid or expired code' });
  await expect(api('/x', { auth: false })).rejects.toBeInstanceOf(ApiError);
});
