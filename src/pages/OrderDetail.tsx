import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { formatNaira } from '../lib/money';
import { startPayment } from '../shop/pay';
import type { Order } from '../shop/types';
import { Button, ButtonLink } from '../ui/Button';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';
import { RouteLine } from '../ui/RouteLine';

const FINAL = new Set(['delivered', 'rejected', 'delivery_failed']);
const FAILED_REASON: Record<string, string> = {
  no_answer: 'The rider could not reach you by phone.',
  not_home: 'Nobody was at the address.',
  refused: 'The delivery was refused.',
  wrong_address: 'The address could not be found.',
};

export function statusText(o: Order): string {
  if (o.status === 'pending') {
    if (o.prescription_review === 'pending') return 'Waiting for the pharmacist to check your prescription';
    if (o.paid) return 'Paid. Waiting for the pharmacy to start preparing it';
    if (o.payment_allowed) return 'Ready to pay';
    return 'Waiting';
  }
  return {
    processing: 'Paid. The pharmacy is preparing your order',
    ready_for_delivery: 'Packed. Waiting for a rider',
    out_for_delivery: 'On the road to you',
    delivered: 'Delivered',
    rejected: 'Cancelled',
    delivery_failed: 'Delivery did not happen',
  }[o.status] ?? o.status;
}

function step(o: Order): number {
  switch (o.status) {
    case 'pending': return o.paid ? 2 : o.payment_allowed ? 1 : 0;
    case 'processing': return 2;
    case 'ready_for_delivery': return 2;
    case 'out_for_delivery': return 3;
    case 'delivered': return 4;
    default: return 0;
  }
}

export function OrderDetail() {
  const { id } = useParams();
  const orderId = Number(id);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [payBusy, setPayBusy] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const load = useCallback(() => {
    if (!Number.isInteger(orderId) || orderId < 1) return setError('Order not found');
    api<Order>(`/orders/${orderId}`).then(setOrder, (e) => setError(errorMessage(e)));
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  // Poll while the order is moving; stop at a final state or when the tab is hidden.
  useEffect(() => {
    if (!order || FINAL.has(order.status)) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 12_000);
    return () => window.clearInterval(timer);
  }, [order, load]);

  async function pay() {
    setPayBusy(true);
    setError(null);
    try {
      window.location.assign(await startPayment(orderId));
    } catch (e) {
      setError(errorMessage(e));
      setPayBusy(false);
    }
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {error ? <p role="alert" className="text-alert">{error}</p> : (
          <LoadingRegion label="Loading your order">
            <Skeleton className="h-10 w-1/2" /><Skeleton className="mt-6 h-64 w-full rounded-[22px]" />
          </LoadingRegion>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Order #{order.id}</h1>
      <p className="mt-2 text-lg" aria-live="polite">{statusText(order)}</p>
      {error ? <p role="alert" className="mt-3 text-alert">{error}</p> : null}

      {order.status !== 'rejected' && order.status !== 'delivery_failed' ? (
        <RouteLine step={step(order)} className="mx-auto mt-6 w-full max-w-xl" />
      ) : null}

      {order.status === 'delivery_failed' && order.delivery_failed_reason ? (
        <p className="mt-6 rounded-field border border-alert/40 bg-alert/8 p-4">
          {FAILED_REASON[order.delivery_failed_reason] ?? 'The delivery did not happen.'} OSBRONT will contact you.
        </p>
      ) : null}

      {order.status === 'pending' && order.prescription_review === 'pending' ? <PrescriptionUpload orderId={order.id} /> : null}

      {order.status === 'pending' && order.payment_allowed && !order.paid ? (
        <div className="label-card mt-6 p-5">
          <p className="font-semibold">Your order is approved. Pay to send it to the pharmacy.</p>
          <Button className="mt-4 w-full sm:w-auto" busy={payBusy} onClick={pay}>
            Pay {order.total_kobo != null ? formatNaira(order.total_kobo) : ''} with Paystack
          </Button>
        </div>
      ) : null}

      {order.delivery_code ? (
        <div className="label-card mt-6 p-5">
          <p className="font-semibold">Your delivery code</p>
          <p className="mt-1 text-sm text-ink/65">Give it to the rider only when your medicine is in your hand.</p>
          <p className="mt-3 font-display text-4xl font-extrabold tracking-[0.3em]" aria-live="polite">
            {showCode ? order.delivery_code : '••••'}
          </p>
          <Button variant="quiet" className="mt-3" onClick={() => setShowCode((s) => !s)}>{showCode ? 'Hide code' : 'Show code'}</Button>
        </div>
      ) : null}

      {order.items ? (
        <section className="label-card mt-6 p-5">
          <h2 className="font-display text-lg font-bold">Receipt</h2>
          <ul className="mt-3 space-y-2">
            {order.items.map((i) => (
              <li key={i.medicine_id} className="flex justify-between gap-4">
                <span>{i.medicine_name} × {i.quantity}</span><span>{formatNaira(i.unit_price_kobo * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="label-perf mt-4" aria-hidden="true" />
          <dl className="mt-4 space-y-1">
            {[['Medicines', order.subtotal_kobo], ['Service fee', order.service_fee_kobo], ['Delivery', order.delivery_fee_kobo]].map(([k, v]) =>
              v != null ? <div key={k as string} className="flex justify-between"><dt>{k}</dt><dd>{formatNaira(v as number)}</dd></div> : null)}
            {order.total_kobo != null ? (
              <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatNaira(order.total_kobo)}</dd></div>
            ) : null}
          </dl>
          {order.delivery_town ? <p className="mt-4 text-sm text-ink/65">Delivering to {order.delivery_town}</p> : null}
        </section>
      ) : null}
      <ButtonLink to="/orders" variant="quiet" className="mt-8">All orders</ButtonLink>
    </div>
  );
}

function PrescriptionUpload({ orderId }: { orderId: number }) {
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError('The file is larger than 5 MB.');
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return setError('Use a PDF, JPG or PNG.');
    setError(null);
    setState('busy');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('purpose', 'document');
      const up = await api<{ reference: string }>('/uploads', { method: 'POST', body: form, auth: false });
      await api('/prescriptions', { method: 'POST', body: { order_id: orderId, document_reference: up.reference } });
      setState('sent');
    } catch (err) {
      const msg = errorMessage(err);
      if (/already exists/i.test(msg)) setState('sent');
      else {
        setError(msg);
        setState('idle');
      }
    } finally {
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="label-card mt-6 p-5">
      <p className="font-semibold">A pharmacist checks your prescription before you pay</p>
      {state === 'sent' ? (
        <p className="mt-2 text-cleared">Prescription received. We will show the Pay button when the pharmacist approves it.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink/65">Upload a clear photo or PDF of your prescription (JPG, PNG or PDF, up to 5 MB). If you already sent it, wait for the pharmacist.</p>
          <label className="mt-4 inline-flex min-h-12 cursor-pointer items-center rounded-full bg-rx px-6 font-semibold text-white hover:bg-[#0952cf]">
            {state === 'busy' ? 'Uploading…' : 'Upload prescription'}
            <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png" className="sr-only"
              disabled={state === 'busy'} onChange={upload} />
          </label>
        </>
      )}
      {error ? <p role="alert" className="mt-3 text-alert">{error}</p> : null}
    </div>
  );
}
