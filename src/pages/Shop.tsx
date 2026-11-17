import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { formatNaira } from '../lib/money';
import { addToCart, cartCount, useCart } from '../shop/cart';
import { TownPicker } from '../shop/TownPicker';
import { useTown } from '../shop/town';
import type { OfferRow, TownChoice } from '../shop/types';
import { Button, ButtonLink } from '../ui/Button';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';

const PAGE = 20;
const NOT_HERE = 'We are not here yet. We will get here soon.';

export function Shop() {
  const [town, setTown] = useTown();
  const [changing, setChanging] = useState(false);
  const [covered, setCovered] = useState<boolean | null>(null);
  const cart = useCart();

  useEffect(() => {
    setCovered(null);
    if (!town) return;
    api<{ covered: boolean }>(`/coverage/check?town_id=${town.id}`, { auth: false })
      .then((r) => setCovered(r.covered), () => setCovered(true)); // let the list decide if the check fails
  }, [town]);

  function pick(t: TownChoice) {
    setTown(t);
    setChanging(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Order medicine</h1>
          {town && !changing ? (
            <p className="mt-2 text-ink/72">
              Delivering to <strong className="text-ink">{town.name}</strong>, {town.lga.name}, {town.state.name}.{' '}
              <button type="button" className="font-semibold text-rx underline" onClick={() => setChanging(true)}>Change</button>
            </p>
          ) : null}
        </div>
        {cart ? (
          <ButtonLink to="/cart" variant="secondary">Cart ({cartCount(cart)})</ButtonLink>
        ) : null}
      </div>

      {!town || changing ? (
        <section className="label-card mt-8 p-6">
          <h2 className="font-display text-xl font-bold">Where should we deliver?</h2>
          <p className="mt-1 text-ink/72">We show the pharmacies and medicines for your town.</p>
          <div className="mt-5"><TownPicker onPick={pick} value={town} /></div>
        </section>
      ) : covered === false ? (
        <section className="label-card mt-8 p-8 text-center">
          <h2 className="font-display text-2xl font-bold">{NOT_HERE}</h2>
          <p className="mt-2 text-ink/72">OSBRONT delivers only in towns where a partner pharmacy serves.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/waitlist">Tell me when you arrive</ButtonLink>
            <Button variant="quiet" onClick={() => setChanging(true)}>Choose another town</Button>
          </div>
        </section>
      ) : covered === null ? (
        <LoadingRegion label="Checking your town"><Skeleton className="mt-8 h-40 w-full rounded-[22px]" /></LoadingRegion>
      ) : (
        <Offers townId={town.id} />
      )}
    </div>
  );
}

function Offers({ townId }: { townId: number }) {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [items, setItems] = useState<OfferRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [moreBusy, setMoreBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReplace, setConfirmReplace] = useState<OfferRow | null>(null);
  const seq = useRef(0);

  function url(offset: number) {
    const p = new URLSearchParams({ town_id: String(townId), limit: String(PAGE), offset: String(offset) });
    if (search) p.set('search', search);
    if (openNow) p.set('open_now', 'true');
    return `/catalog/offers?${p}`;
  }

  useEffect(() => {
    const mine = ++seq.current;
    setItems(null);
    setError(null);
    api<{ items: OfferRow[]; total: number }>(url(0), { auth: false }).then(
      (r) => { if (mine === seq.current) { setItems(r.items); setTotal(r.total); } },
      (e) => { if (mine === seq.current) setError(errorMessage(e)); },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [townId, search, openNow]);

  async function more() {
    if (!items) return;
    setMoreBusy(true);
    try {
      const r = await api<{ items: OfferRow[]; total: number }>(url(items.length), { auth: false });
      setItems([...items, ...r.items]);
      setTotal(r.total);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setMoreBusy(false);
    }
  }

  function add(offer: OfferRow, replace = false) {
    const result = addToCart(offer, replace);
    if (result === 'other_pharmacy') setConfirmReplace(offer);
    else if (result === 'full') setNotice('Your cart is full (30 medicines).');
    else {
      setConfirmReplace(null);
      setNotice(`${offer.name} added to your cart.`);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    setSearch(query.trim().slice(0, 80));
  }

  return (
    <section className="mt-8">
      <form onSubmit={submit} className="flex flex-wrap items-center gap-3" role="search">
        <label htmlFor="shop-search" className="sr-only">Search medicines</label>
        <input id="shop-search" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80}
          placeholder="Search, for example paracetamol"
          className="min-h-12 flex-1 rounded-field border border-ink/20 bg-white px-4 text-base hover:border-ink/40" />
        <Button type="submit">Search</Button>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} className="h-5 w-5 accent-rx" />
          Open now
        </label>
      </form>

      <p aria-live="polite" className="mt-3 min-h-6 text-sm text-cleared">{notice}</p>
      {confirmReplace ? (
        <div role="alertdialog" aria-label="Start a new cart" className="mt-2 rounded-field border border-label/60 bg-label/15 p-4">
          <p>Your cart has medicines from another pharmacy. One order comes from one pharmacy.</p>
          <div className="mt-3 flex gap-3">
            <Button onClick={() => add(confirmReplace, true)}>Start a new cart</Button>
            <Button variant="quiet" onClick={() => setConfirmReplace(null)}>Keep my cart</Button>
          </div>
        </div>
      ) : null}

      {error ? <p role="alert" className="mt-4 text-alert">{error}</p> : null}
      {items === null && !error ? (
        <LoadingRegion label="Loading medicines">
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-40 rounded-[22px]" />)}
          </div>
        </LoadingRegion>
      ) : null}
      {items && items.length === 0 ? (
        <p className="mt-6 text-ink/72">No medicines match. Try another name{openNow ? ' or include closed pharmacies' : ''}.</p>
      ) : null}
      {items && items.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((o) => (
            <li key={`${o.pharmacy_id}-${o.medicine_id}`} className="label-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold leading-snug">{o.name} <span className="font-normal text-ink/65">{o.strength}</span></h3>
                <span className="whitespace-nowrap font-display text-lg font-bold">{formatNaira(o.price_kobo)}</span>
              </div>
              <p className="mt-1 text-sm text-ink/65">{[o.dosage_form, o.pack].filter(Boolean).join(' · ')}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {o.requires_prescription ? <span className="rounded-full bg-ink/8 px-2.5 py-1">Needs a prescription</span> : null}
                {o.stock_level === 'low' ? <span className="rounded-full bg-label/25 px-2.5 py-1">Few left</span> : null}
                <span className={`rounded-full px-2.5 py-1 ${o.is_open ? 'bg-cleared/12 text-cleared' : 'bg-alert/10 text-alert'}`}>
                  {o.is_open ? 'Open' : 'Closed now'}
                </span>
              </div>
              <p className="mt-3 text-sm">{o.pharmacy_name}, {o.town}</p>
              <Button className="mt-4 w-full" onClick={() => add(o)} disabled={!o.is_open}>
                {o.is_open ? 'Add to cart' : 'Pharmacy closed'}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {items && items.length < total ? (
        <div className="mt-6 text-center"><Button variant="quiet" busy={moreBusy} onClick={more}>Show more</Button></div>
      ) : null}
      <p className="mt-10 text-sm text-ink/60">Not sure what you need? <Link className="underline" to="/how-it-works">A pharmacist checks every order</Link>.</p>
    </section>
  );
}
