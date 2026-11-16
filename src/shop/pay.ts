import { api, ApiError } from '../lib/api';

/** Only Paystack's own checkout pages, over https. */
export function isPaystackUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' && (host === 'paystack.com' || host.endsWith('.paystack.com')
      || host === 'paystack.co' || host.endsWith('.paystack.co'));
  } catch {
    return false;
  }
}

/** Create the payment (the server sets the amount), open Paystack. */
export async function startPayment(orderId: number): Promise<string> {
  try {
    await api(`/payments/orders/${orderId}`, { method: 'POST', body: { idempotency_key: `web-order-${orderId}` } });
  } catch (err) {
    if (!(err instanceof ApiError && err.status === 409 && /already exists/i.test(err.message))) throw err;
  }
  const init = await api<{ authorization_url: string }>(`/payments/orders/${orderId}/initialize`, { method: 'POST' });
  if (!isPaystackUrl(init.authorization_url)) throw new ApiError(502, 'The payment page could not be opened. Try again.');
  return init.authorization_url;
}
