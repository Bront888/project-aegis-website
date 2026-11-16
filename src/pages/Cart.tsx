import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { api, errorMessage } from '../lib/api';
import { formatNaira } from '../lib/money';
import { clearCart, MAX_QTY, setQuantity, useCart } from '../shop/cart';
import { useTown } from '../shop/town';
import type { Order } from '../shop/types';
import { Button, ButtonLink } from '../ui/Button';
import { FormError } from '../ui/Field';

export function Cart() {
  const cart = useCart();
  const [town] = useTown();
  const { status, user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!cart) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-3 text-ink/72">Find your medicine and add it here.</p>
        <ButtonLink to="/shop" className="mt-8">Order medicine</ButtonLink>
      </div>
    );
  }

  const estimate = cart.lines.reduce((sum, l) => sum + l.price_kobo * l.quantity, 0);
  const needsRx = cart.lines.some((l) => l.requires_prescription);
  const signedInPatient = status === 'authenticated' && user?.role === 'patient';

  async function checkout(e: FormEvent) {
    e.preventDefault();
    if (busy || !cart) return;
    if (!town) return setError('Choose your town on the order page first.');
    if (address.trim().length < 10) return setError('Enter the full delivery address (street, landmark).');
    setError(null);
    setBusy(true);
    try {
      const order = await api<Order>('/orders/checkout', {
        method: 'POST',
        body: {
          pharmacy_id: cart.pharmacy_id,
          delivery_address: address.trim(),
          delivery_town_id: town.id,
          // Ids and quantities only: the server sets every price.
          items: cart.lines.map((l) => ({ medicine_id: l.medicine_id, quantity: l.quantity })),
        },
      });
      clearCart();
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
      <section>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Your cart</h1>
        <p className="mt-2 text-ink/72">From <strong className="text-ink">{cart.pharmacy_name}</strong></p>
        <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
          {cart.lines.map((l) => (
            <li key={l.medicine_id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <p className="font-semibold">{l.name} <span className="font-normal text-ink/65">{l.strength}</span></p>
                <p className="text-sm text-ink/65">{l.pack ?? ''}{l.requires_prescription ? ' · Needs a prescription' : ''}</p>
              </div>
              <div className="flex items-center gap-3">
                <button type="button" aria-label={`One less ${l.name}`} onClick={() => setQuantity(l.medicine_id, l.quantity - 1)}
                  className="h-10 w-10 rounded-full border border-ink/20 text-lg font-bold hover:bg-ink/6">−</button>
                <span aria-live="polite" className="w-6 text-center font-semibold">{l.quantity}</span>
                <button type="button" aria-label={`One more ${l.name}`} disabled={l.quantity >= MAX_QTY}
                  onClick={() => setQuantity(l.medicine_id, l.quantity + 1)}
                  className="h-10 w-10 rounded-full border border-ink/20 text-lg font-bold hover:bg-ink/6 disabled:opacity-40">+</button>
                <span className="w-28 text-right font-semibold">{formatNaira(l.price_kobo * l.quantity)}</span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-lg"><span>Medicines (estimate)</span><strong>{formatNaira(estimate)}</strong></p>
        <p className="mt-1 text-sm text-ink/65">The service fee and delivery fee are added at checkout. Prices are confirmed by the pharmacy when you place the order.</p>
        <Link to="/shop" className="mt-4 inline-block font-semibold text-rx underline">Add more medicines</Link>
      </section>

      <section className="label-card h-fit p-6">
        <h2 className="font-display text-xl font-bold">Checkout</h2>
        {needsRx ? (
          <p className="mt-3 rounded-field bg-ink/6 p-3 text-sm">
            Some medicines need a prescription. After you place the order, upload it; a pharmacist checks it before you pay.
          </p>
        ) : null}
        {!signedInPatient ? (
          <div className="mt-4">
            <p className="text-ink/72">Sign in with a patient account to place the order.</p>
            <div className="mt-4 flex gap-3">
              <ButtonLink to="/login" state={{ from: '/cart' }}>Sign in</ButtonLink>
              <ButtonLink to="/register" variant="quiet">Create account</ButtonLink>
            </div>
          </div>
        ) : (
          <form onSubmit={checkout} className="mt-4 space-y-4" noValidate>
            <FormError message={error} />
            <p className="text-sm">Town: <strong>{town ? `${town.name}, ${town.lga.name}` : 'not chosen'}</strong></p>
            <div>
              <label htmlFor="addr" className="mb-1.5 block text-sm font-semibold">Delivery address</label>
              <textarea id="addr" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} rows={3}
                className="block w-full rounded-field border border-ink/20 bg-white px-4 py-3 text-base hover:border-ink/40"
                placeholder="House number, street, nearest landmark" />
              <p className="mt-1.5 text-sm text-ink/65">Only your rider sees this address.</p>
            </div>
            <Button type="submit" busy={busy} className="w-full">Place order</Button>
          </form>
        )}
      </section>
    </div>
  );
}
