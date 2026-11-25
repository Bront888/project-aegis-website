import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, api, apiBlob, errorMessage } from '../../lib/api';
import { formatNaira } from '../../lib/money';
import { stageOf } from '../../pharmacy/logic';
import type { Prescription } from '../../pharmacy/types';
import type { Order } from '../../shop/types';
import { Button } from '../../ui/Button';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';

/** Shows the prescription from memory only; nothing is saved to the device. */
function PrescriptionView({ orderId }: { orderId: number }) {
  const [file, setFile] = useState<{ url: string; pdf: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    apiBlob(`/prescriptions/order/${orderId}/document`).then(
      (b) => {
        if (cancelled) return;
        url = URL.createObjectURL(b);
        setFile({ url, pdf: b.type === 'application/pdf' });
      },
      (e) => !cancelled && setError(e instanceof ApiError && e.status === 404 ? 'The patient has not uploaded a prescription yet.' : errorMessage(e)),
    );
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [orderId]);

  if (error) return <p className="rounded-field border border-ink/15 px-4 py-3">{error}</p>;
  if (!file) return <LoadingRegion label="Loading prescription"><Skeleton className="h-80 rounded-[22px]" /></LoadingRegion>;
  return file.pdf ? (
    <iframe title="Prescription" src={file.url} className="h-[70vh] w-full rounded-field border border-ink/15 bg-white" />
  ) : (
    <img src={file.url} alt="Prescription uploaded by the patient" className="max-h-[70vh] w-full rounded-field border border-ink/15 bg-white object-contain" />
  );
}

export function PharmacyOrder() {
  const id = Number(useParams().id);
  const [order, setOrder] = useState<Order | null>(null);
  const [rx, setRx] = useState<Prescription | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<'reject_rx' | 'cancel' | null>(null);
  const [note, setNote] = useState('');
  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const o = await api<Order>(`/orders/${id}`);
      setOrder(o);
      if (o.prescription_required) {
        try {
          setRx(await api<Prescription>(`/prescriptions/order/${id}`));
        } catch (e) {
          if (!(e instanceof ApiError && e.status === 404)) throw e;
          setRx(null);
        }
      }
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id]);

  useEffect(() => {
    document.title = `Order #${id} · OSBRONT`;
    load();
    const t = window.setInterval(load, 15000);
    return () => window.clearInterval(t);
  }, [id, load]);

  async function act(run: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError(null);
    try {
      await run();
      setDone(message);
      setConfirm(null);
      setNote('');
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const reviewRx = (status: 'approved' | 'rejected') => rx && act(
    () => api(`/prescriptions/${rx.id}/review`, { method: 'POST', body: { status, review_notes: note.trim() || null } }),
    status === 'approved' ? 'Prescription approved. The patient can now pay.' : 'Prescription rejected. The order is cancelled and nothing was paid.',
  );
  const start = () => act(() => api(`/orders/${id}/review`, { method: 'POST', body: { status: 'processing' } }), 'Started. Pack the order, then mark it ready.');
  const cancel = () => act(() => api(`/orders/${id}/review`, { method: 'POST', body: { status: 'rejected' } }), 'Order cancelled.');
  const ready = () => act(() => api(`/orders/${id}/ready`, { method: 'POST' }), 'Marked ready. A rider will collect it.');

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {error ? <p role="alert" className="text-alert">{error}</p> : (
          <LoadingRegion label="Loading order"><Skeleton className="h-10 w-1/2" /><Skeleton className="mt-6 h-60 rounded-[22px]" /></LoadingRegion>
        )}
      </div>
    );
  }

  const stage = stageOf(order);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/pharmacy" className="text-sm font-semibold text-rx underline">Back to orders</Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Order #{order.id}</h1>
      <p className="mt-1 text-ink/70">
        {order.delivery_town ? `Delivery to ${order.delivery_town}. ` : ''}The rider gets the address; you never need it.
      </p>

      {done ? <p role="status" className="mt-5 rounded-field border border-cleared/40 bg-cleared/8 px-4 py-3 font-medium">{done}</p> : null}
      {error ? <p role="alert" className="mt-5 rounded-field border border-alert/40 bg-alert/6 px-4 py-3 text-alert">{error}</p> : null}

      <section className="label-card mt-6 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">Medicines</h2>
        <ul className="mt-3 divide-y divide-ink/10">
          {order.items?.map((i) => (
            <li key={i.medicine_id} className="flex justify-between gap-4 py-2">
              <span>{i.quantity} × {i.medicine_name}</span>
              <span className="text-ink/70">{formatNaira(i.unit_price_kobo * i.quantity)}</span>
            </li>
          ))}
        </ul>
        {order.pharmacy_payout_kobo != null ? (
          <p className="mt-3 flex justify-between border-t border-ink/15 pt-3 font-semibold">
            <span>You receive</span><span>{formatNaira(order.pharmacy_payout_kobo)}</span>
          </p>
        ) : null}
      </section>

      {stage === 'check' ? (
        <section className="mt-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Check the prescription</h2>
          <PrescriptionView orderId={order.id} />
          {rx ? (
            <>
              <label className="block text-sm font-medium">
                Note for the patient (optional)
                <textarea value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} rows={2}
                  className="mt-1 w-full rounded-field border border-ink/25 bg-white px-3 py-2" />
              </label>
              {confirm === 'reject_rx' ? (
                <div className="rounded-field border border-alert/40 bg-alert/6 p-4">
                  <p className="font-medium">Reject this prescription? The order is cancelled and the stock goes back on your list.</p>
                  <div className="mt-3 flex gap-3">
                    <Button busy={busy} className="bg-alert hover:bg-alert" onClick={() => reviewRx('rejected')}>Yes, reject</Button>
                    <Button variant="quiet" onClick={() => setConfirm(null)}>Back</Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Button busy={busy} onClick={() => reviewRx('approved')}>Approve prescription</Button>
                  <Button variant="quiet" onClick={() => setConfirm('reject_rx')}>Reject</Button>
                </div>
              )}
            </>
          ) : null}
        </section>
      ) : null}

      {stage === 'awaiting_payment' ? (
        <p className="mt-6 rounded-field border border-ink/15 px-4 py-3">Waiting for the patient to pay. Do not start yet.</p>
      ) : null}

      {stage === 'start' ? (
        <div className="mt-6 flex flex-wrap gap-3">
          <Button busy={busy} onClick={start}>Paid: start preparing</Button>
          {confirm === 'cancel' ? null : <Button variant="quiet" onClick={() => setConfirm('cancel')}>Cannot fill this order</Button>}
        </div>
      ) : null}

      {stage === 'preparing' ? (
        <div className="mt-6">
          <p className="mb-3 text-ink/72">Pack and seal the order. Do not write the medicine names on the outside.</p>
          <Button busy={busy} onClick={ready}>Packed and ready for the rider</Button>
        </div>
      ) : null}

      {stage === 'ready' ? (
        <p className="mt-6 rounded-field border border-ink/15 px-4 py-3">Ready at your counter. Hand it only to the OSBRONT rider sent for this order.</p>
      ) : null}

      {confirm === 'cancel' ? (
        <div className="mt-4 rounded-field border border-alert/40 bg-alert/6 p-4">
          <p className="font-medium">Cancel this paid order? OSBRONT refunds the patient in full, and the stock goes back on your list.</p>
          <div className="mt-3 flex gap-3">
            <Button busy={busy} className="bg-alert hover:bg-alert" onClick={cancel}>Yes, cancel</Button>
            <Button variant="quiet" onClick={() => setConfirm(null)}>Back</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
