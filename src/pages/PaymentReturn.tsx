import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { ButtonLink } from '../ui/Button';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';

/** Paystack sends the patient here with ?reference=…; the server checks the
 *  payment with Paystack itself, the page never trusts the query string. */
export function PaymentReturn() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const reference = params.get('reference') ?? params.get('trxref') ?? '';

  useEffect(() => {
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(reference)) {
      setError('This payment link is not valid. Open your orders to check the payment.');
      return;
    }
    api<{ order_id: number }>('/payments/confirm', { method: 'POST', body: { provider_reference: reference } })
      .then((p) => navigate(`/orders/${p.order_id}`, { replace: true }), (e) => setError(errorMessage(e)));
  }, [reference, navigate]);

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      {error ? (
        <>
          <h1 className="font-display text-2xl font-extrabold">We could not confirm the payment yet</h1>
          <p role="alert" className="mt-3 text-ink/72">{error}</p>
          <ButtonLink to="/orders" className="mt-8">See my orders</ButtonLink>
        </>
      ) : (
        <LoadingRegion label="Confirming your payment">
          <h1 className="font-display text-2xl font-extrabold">Confirming your payment</h1>
          <Skeleton className="mx-auto mt-6 h-4 w-2/3" />
        </LoadingRegion>
      )}
    </div>
  );
}
