import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { api, errorMessage } from '../../lib/api';
import { formatNaira } from '../../lib/money';
import { groupByStage, STAGES } from '../../pharmacy/logic';
import { OpenCard } from '../../pharmacy/OpenCard';
import { PayoutTab } from '../../pharmacy/PayoutTab';
import { StockTab } from '../../pharmacy/StockTab';
import type { Order } from '../../shop/types';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';

const TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'stock', label: 'Stock' },
  { id: 'payout', label: 'Payout account' },
] as const;
type Tab = (typeof TABS)[number]['id'];

function itemsLine(o: Order): string {
  const n = o.items?.reduce((s, i) => s + i.quantity, 0) ?? o.quantity;
  return `${n} item${n === 1 ? '' : 's'}${o.delivery_town ? ` · ${o.delivery_town}` : ''}`;
}

function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<Order[]>('/orders').then((o) => { setOrders(o); setError(null); }, (e) => setError(errorMessage(e)));
  }, []);
  useEffect(() => {
    load();
    const t = window.setInterval(load, 15000);
    return () => window.clearInterval(t);
  }, [load]);

  if (!orders) {
    return error ? <p role="alert" className="text-alert">{error}</p> : (
      <LoadingRegion label="Loading orders">
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-[22px]" />)}</div>
      </LoadingRegion>
    );
  }
  const groups = groupByStage(orders);
  const active = STAGES.filter((s) => groups[s.stage].length);

  return (
    <div className="space-y-8">
      {error ? <p role="alert" className="text-sm text-alert">{error} Showing the last list we had.</p> : null}
      {active.length === 0 ? <p className="font-medium">No orders waiting. New ones appear here by themselves.</p> : null}
      {active.map(({ stage, title, hint }) => (
        <section key={stage} aria-labelledby={`h-${stage}`}>
          <h2 id={`h-${stage}`} className="font-display text-xl font-bold">
            {title} <span className="text-ink/50">({groups[stage].length})</span>
          </h2>
          <p className="text-sm text-ink/65">{hint}</p>
          <ul className="mt-3 space-y-2">
            {groups[stage].map((o) => (
              <li key={o.id}>
                <Link to={`/pharmacy/orders/${o.id}`}
                  className={`label-card flex items-center justify-between gap-4 p-4 hover:border-rx ${stage === 'check' || stage === 'start' ? 'border-l-4 border-l-label' : ''}`}>
                  <span>
                    <span className="block font-semibold">Order #{o.id}</span>
                    <span className="text-sm text-ink/65">{itemsLine(o)}</span>
                  </span>
                  {o.pharmacy_payout_kobo != null ? (
                    <span className="text-right text-sm">
                      <span className="block text-ink/60">You receive</span>
                      <span className="font-display font-bold">{formatNaira(o.pharmacy_payout_kobo)}</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.done.length ? (
        <details>
          <summary className="cursor-pointer font-semibold">Finished and cancelled ({groups.done.length})</summary>
          <ul className="mt-3 space-y-2">
            {groups.done.slice(0, 30).map((o) => (
              <li key={o.id}>
                <Link to={`/pharmacy/orders/${o.id}`} className="flex justify-between gap-4 rounded-field px-3 py-2 hover:bg-ink/5">
                  <span>Order #{o.id}</span>
                  <span className="text-sm text-ink/65">{o.status.replace(/_/g, ' ')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

export function PharmacyDashboard() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab: Tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'orders');

  useEffect(() => {
    document.title = 'Your pharmacy · OSBRONT';
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Your pharmacy</h1>
      <p className="mt-1 text-ink/65">Signed in as {user?.full_name}</p>
      <div className="mt-6"><OpenCard /></div>

      <div role="tablist" aria-label="Pharmacy" className="mt-8 flex gap-1 overflow-x-auto border-b border-ink/15">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} id={`tab-${t.id}`}
            aria-controls={`panel-${t.id}`}
            onClick={() => setParams(t.id === 'orders' ? {} : { tab: t.id }, { replace: true })}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 font-semibold ${tab === t.id ? 'border-rx text-rx' : 'border-transparent text-ink/70 hover:text-ink'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-6">
        {tab === 'orders' ? <OrdersTab /> : tab === 'stock' ? <StockTab /> : <PayoutTab />}
      </div>
    </div>
  );
}
