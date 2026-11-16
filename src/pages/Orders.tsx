import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { formatNaira } from '../lib/money';
import type { Order } from '../shop/types';
import { ButtonLink } from '../ui/Button';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';
import { statusText } from './OrderDetail';

export function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Order[]>('/orders').then((o) => setOrders([...o].sort((a, b) => b.id - a.id)), (e) => setError(errorMessage(e)));
  }, []);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Your orders</h1>
      {error ? <p role="alert" className="mt-4 text-alert">{error}</p> : null}
      {!orders && !error ? (
        <LoadingRegion label="Loading orders">
          <div className="mt-6 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-[22px]" />)}</div>
        </LoadingRegion>
      ) : null}
      {orders && orders.length === 0 ? (
        <div className="mt-8">
          <p className="text-ink/72">No orders yet.</p>
          <ButtonLink to="/shop" className="mt-4">Order medicine</ButtonLink>
        </div>
      ) : null}
      <ul className="mt-6 space-y-3">
        {orders?.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`} className="label-card flex items-center justify-between gap-4 p-5 hover:border-rx">
              <span>
                <span className="block font-semibold">Order #{o.id}</span>
                <span className="text-sm text-ink/65">{statusText(o)}</span>
              </span>
              {o.total_kobo != null ? <span className="font-display font-bold">{formatNaira(o.total_kobo)}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
