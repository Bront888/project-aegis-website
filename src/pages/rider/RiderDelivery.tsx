import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, api, errorMessage } from '../../lib/api';
import { formatNaira } from '../../lib/money';
import { cleanCode, FAIL_REASONS, telHref, type FailReason } from '../../rider/logic';
import type { Job } from '../../rider/types';
import type { Order } from '../../shop/types';
import { Button } from '../../ui/Button';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';

type RiderOrder = Order & { delivery_address?: string | null; patient_phone?: string | null; delivery_failed_reason?: string | null };

/** One delivery, step by step: collect, deliver with the patient's code, or report a failed delivery. */
export function RiderDelivery() {
  const id = Number(useParams().id);
  const [order, setOrder] = useState<RiderOrder | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [failing, setFailing] = useState(false);
  const [reason, setReason] = useState<FailReason | ''>('');
  const [note, setNote] = useState('');
  const [called, setCalled] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [o, mine] = await Promise.all([api<RiderOrder>(`/orders/${id}`), api<Job[]>('/courier/deliveries')]);
      setOrder(o);
      const j = mine.find((x) => x.order_id === id);
      if (j) setJob(j);
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id]);

  useEffect(() => {
    document.title = `Delivery #${id} · OSBRONT`;
    load();
  }, [id, load]);

  async function run(fn: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setDone(message);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function complete(e: FormEvent) {
    e.preventDefault();
    const c = cleanCode(code);
    if (!c) return setError('Enter the 4-digit code the patient reads to you.');
    setBusy(true);
    setError(null);
    try {
      await api(`/orders/${id}/complete-delivery`, { method: 'POST', body: { delivery_code: c } });
      setCode('');
      setDone(`Delivered. ${job ? `${formatNaira(job.earning_kobo)} is added to your earnings.` : ''}`);
      await load();
    } catch (err) {
      setCode('');
      setError(err instanceof ApiError && err.status === 400 ? 'That code is wrong. Ask the patient to read it again.' : errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function fail(e: FormEvent) {
    e.preventDefault();
    if (!reason) return setError('Choose what happened.');
    if (!called) return setError('Call the patient first, then tick the box.');
    await run(() => api(`/orders/${id}/delivery-failed`, {
      method: 'POST', body: { reason, note: note.trim() || null, called_patient: true },
    }), 'Reported. Take the package back to the pharmacy. You still earn half the delivery fee.');
    setFailing(false);
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        {error ? <p role="alert" className="text-alert">{error}</p> : (
          <LoadingRegion label="Loading delivery"><Skeleton className="h-10 w-1/2" /><Skeleton className="mt-6 h-64 rounded-[22px]" /></LoadingRegion>
        )}
      </div>
    );
  }

  const tel = telHref(order.patient_phone);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-10">
      <Link to="/rider?tab=mine" className="text-sm font-semibold text-rx underline">Back to my deliveries</Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Delivery #{order.id}</h1>

      {done ? <p role="status" className="mt-5 rounded-field border border-cleared/40 bg-cleared/8 px-4 py-3 font-medium">{done}</p> : null}
      {error ? <p role="alert" className="mt-5 rounded-field border border-alert/40 bg-alert/6 px-4 py-3 text-alert">{error}</p> : null}

      {job ? (
        <section className="label-card mt-6 p-5">
          <p className="text-sm text-ink/60">Collect from</p>
          <p className="font-semibold">{job.pickup.name}</p>
          <p className="text-ink/75">{[job.pickup.street_address, job.pickup.town].filter(Boolean).join(', ')}</p>
          <p className="mt-3 text-sm text-ink/60">You earn</p>
          <p className="font-display text-xl font-bold">{formatNaira(job.earning_kobo)}</p>
        </section>
      ) : null}

      {order.status === 'ready_for_delivery' || order.status === 'out_for_delivery' ? (
        <section className="label-card mt-4 p-5">
          <p className="text-sm text-ink/60">Deliver to</p>
          <p className="font-semibold">{order.delivery_address}</p>
          <p className="text-ink/75">{order.delivery_town}</p>
          {tel ? (
            <a href={tel} className="mt-4 inline-flex min-h-12 items-center rounded-full border-2 border-rx px-5 font-semibold text-rx">
              Call the patient
            </a>
          ) : null}
          <p className="mt-3 text-sm text-ink/65">Keep the address and number private. Never say what is in the package.</p>
        </section>
      ) : null}

      {order.status === 'ready_for_delivery' ? (
        <div className="mt-6">
          <p className="mb-3 text-ink/75">Collect the sealed package at the pharmacy counter, then start the delivery.</p>
          <Button busy={busy} onClick={() => run(() => api(`/orders/${id}/start-delivery`, { method: 'POST' }), 'On your way. Ask the patient for their 4-digit code at the door.')}>
            I have the package: start delivery
          </Button>
        </div>
      ) : null}

      {order.status === 'out_for_delivery' && !failing ? (
        <form onSubmit={complete} noValidate className="mt-6">
          <label className="block font-semibold" htmlFor="code">Patient's delivery code</label>
          <p className="text-sm text-ink/65">Hand over the package only after the patient reads you this code.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <input id="code" inputMode="numeric" autoComplete="off" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)}
              className="min-h-12 w-40 rounded-field border border-ink/25 bg-white px-4 text-center font-display text-2xl tracking-[0.4em]" />
            <Button type="submit" busy={busy}>Confirm delivery</Button>
          </div>
          <button type="button" className="mt-6 font-semibold text-ink/70 underline" onClick={() => { setFailing(true); setError(null); }}>
            I could not deliver it
          </button>
        </form>
      ) : null}

      {order.status === 'out_for_delivery' && failing ? (
        <form onSubmit={fail} noValidate className="mt-6 rounded-field border border-alert/40 bg-alert/6 p-5">
          <fieldset>
            <legend className="font-semibold">What happened?</legend>
            <div className="mt-2 space-y-2">
              {FAIL_REASONS.map((r) => (
                <label key={r.value} className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} className="size-5 accent-[var(--color-rx)]" />
                  {r.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-4 block text-sm font-medium">
            Note (optional)
            <textarea value={note} maxLength={300} rows={2} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-field border border-ink/25 bg-white px-3 py-2" />
          </label>
          <label className="mt-3 flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={called} onChange={(e) => setCalled(e.target.checked)} className="mt-1 size-5 accent-[var(--color-rx)]" />
            I called the patient before reporting this.
          </label>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="submit" busy={busy} className="bg-alert hover:bg-alert">Report failed delivery</Button>
            <Button type="button" variant="quiet" onClick={() => setFailing(false)}>Back</Button>
          </div>
        </form>
      ) : null}

      {order.status === 'delivered' ? <p className="mt-6 font-medium">This delivery is complete.</p> : null}
      {order.status === 'delivery_failed' ? (
        <p className="mt-6 font-medium">Reported as not delivered. Take the package back to {job?.pickup.name ?? 'the pharmacy'}.</p>
      ) : null}
    </div>
  );
}
