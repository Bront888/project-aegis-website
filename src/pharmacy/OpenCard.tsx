import { useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { validCloseTime } from './logic';
import type { OpenState } from './types';

function lagosTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' });
}

/** Open/closed switch and the optional daily closing time. */
export function OpenCard() {
  const [state, setState] = useState<OpenState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [close, setClose] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    api<OpenState>('/pharmacist/pharmacy/open').then(
      (s) => { setState(s); setClose(s.auto_close_time ?? ''); },
      (e) => setError(errorMessage(e)),
    );
  }, []);

  async function toggle() {
    if (!state) return;
    setBusy(true);
    setError(null);
    try {
      setState(await api<OpenState>('/pharmacist/pharmacy/open', { method: 'PUT', body: { open: !state.is_open } }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function saveHours() {
    if (!validCloseTime(close)) return setError('Use a 24-hour time like 21:00, or leave it empty.');
    setBusy(true);
    setError(null);
    try {
      const s = await api<OpenState>('/pharmacist/pharmacy/hours', { method: 'PUT', body: { auto_close_time: close || null } });
      setState(s);
      setEditing(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!state) {
    return error ? <p role="alert" className="text-alert">{error}</p> : <Skeleton className="h-28 rounded-[22px]" />;
  }

  return (
    <section aria-label="Open or closed"
      className={`rounded-[22px] border-2 p-5 sm:p-6 ${state.is_open ? 'border-cleared bg-cleared/8' : 'border-ink/15 bg-paper'}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-2xl font-bold" aria-live="polite">
            {state.is_open ? 'Open for orders' : 'Closed'}
          </p>
          <p className="mt-1 text-sm text-ink/70">
            {state.is_open
              ? state.open_until ? `Closes automatically at ${lagosTime(state.open_until)}.` : 'Stays open until you close it.'
              : 'Patients can still see your medicines, but cannot order until you open.'}
          </p>
        </div>
        <Button busy={busy} variant={state.is_open ? 'quiet' : 'primary'} onClick={toggle}
          aria-pressed={state.is_open}>
          {state.is_open ? 'Close now' : 'Open now'}
        </Button>
      </div>
      <div className="mt-4 border-t border-ink/10 pt-4 text-sm">
        {editing ? (
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-medium">Close every day at (Lagos time)</span>
              <input type="time" value={close} onChange={(e) => setClose(e.target.value)}
                className="min-h-11 rounded-field border border-ink/25 bg-white px-3" />
            </label>
            <Button busy={busy} onClick={saveHours} className="min-h-11">Save</Button>
            <Button variant="quiet" className="min-h-11" onClick={() => { setEditing(false); setClose(state.auto_close_time ?? ''); }}>Cancel</Button>
            <span className="w-full text-ink/60">Leave empty to stay open until you close it.</span>
          </div>
        ) : (
          <p>
            Daily closing time: <strong>{state.auto_close_time ?? 'none'}</strong>{' '}
            <button type="button" className="ml-2 font-semibold text-rx underline" onClick={() => setEditing(true)}>Change</button>
          </p>
        )}
      </div>
      {error ? <p role="alert" className="mt-3 text-sm text-alert">{error}</p> : null}
    </section>
  );
}
