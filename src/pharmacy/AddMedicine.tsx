import { useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../lib/api';
import { Button } from '../ui/Button';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';
import { nairaToKobo, validStock } from './logic';
import type { InventoryItem, MasterMedicine } from './types';

const input = 'min-h-11 rounded-field border border-ink/25 bg-white px-3 text-base';

function label(m: MasterMedicine) {
  return [m.name, m.strength, m.dosage_form].filter(Boolean).join(' · ');
}

function AddForm({ med, onAdded, onCancel }: { med: MasterMedicine; onAdded: (i: InventoryItem) => void; onCancel: () => void }) {
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const kobo = nairaToKobo(price);
    const qty = validStock(stock);
    if (kobo === null) return setError('Price: use naira like 1500 or 1500.50 (up to ₦1,000,000).');
    if (qty === null) return setError('Stock: a whole number from 0 to 100,000.');
    setBusy(true);
    setError(null);
    try {
      onAdded(await api<InventoryItem>(`/pharmacist/inventory/${med.id}`, {
        method: 'PUT', body: { price_kobo: kobo, stock_quantity: qty, is_available: true },
      }));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Your price (₦)</span>
        <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} maxLength={13} className={input} autoFocus />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">In stock</span>
        <input inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} maxLength={6} className={input} />
      </label>
      <Button type="submit" busy={busy} className="min-h-11">Add to my list</Button>
      <Button type="button" variant="quiet" className="min-h-11" onClick={onCancel}>Cancel</Button>
      {error ? <p role="alert" className="col-span-2 text-sm text-alert sm:col-span-4">{error}</p> : null}
    </form>
  );
}

/** Search OSBRONT's master list and add a medicine to this pharmacy's stock. */
export function AddMedicine({ onAdded }: { onAdded: (i: InventoryItem) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ total: number; items: MasterMedicine[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const term = query.trim();
    setLoading(true);
    const t = window.setTimeout(() => {
      const qs = new URLSearchParams({ limit: '20' });
      if (term) qs.set('search', term.slice(0, 80));
      api<{ total: number; items: MasterMedicine[] }>(`/pharmacist/medicines?${qs}`).then(
        (r) => { setResults(r); setError(null); setLoading(false); },
        (e) => { setError(errorMessage(e)); setLoading(false); },
      );
    }, 300);
    return () => window.clearTimeout(t);
  }, [open, query]);

  if (!open) {
    return <Button className="mt-5" onClick={() => setOpen(true)}>Add a medicine</Button>;
  }

  return (
    <section aria-labelledby="add-med" className="label-card mt-5 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 id="add-med" className="font-display text-lg font-bold">Add a medicine</h3>
        <button type="button" className="text-sm font-semibold underline" onClick={() => { setOpen(false); setPicked(null); }}>Close</button>
      </div>
      <input type="search" value={query} maxLength={80} onChange={(e) => { setQuery(e.target.value); setPicked(null); }}
        placeholder="Search by name, e.g. paracetamol" aria-label="Search the medicine list"
        className="mt-3 min-h-12 w-full rounded-field border border-ink/25 bg-white px-4" autoFocus />
      {error ? <p role="alert" className="mt-3 text-sm text-alert">{error}</p> : null}
      {loading && !results ? (
        <LoadingRegion label="Searching"><div className="mt-3 space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 rounded-field" />)}</div></LoadingRegion>
      ) : null}
      {results ? (
        <ul className={`mt-3 divide-y divide-ink/10 ${loading ? 'opacity-60' : ''}`} aria-busy={loading || undefined}>
          {results.items.map((m) => (
            <li key={m.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  <span className="block font-semibold">{label(m)}</span>
                  <span className="text-sm text-ink/60">
                    {m.requires_prescription ? 'Prescription needed' : 'No prescription'}
                    {m.generic_name && m.generic_name.toLowerCase() !== m.name.toLowerCase() ? ` · ${m.generic_name}` : ''}
                    {m.pack ? ` · ${m.pack}` : ''}
                  </span>
                </span>
                {m.on_my_list ? (
                  <span className="text-sm font-semibold text-cleared">On your list</span>
                ) : picked === m.id ? null : (
                  <Button variant="quiet" className="min-h-10 px-4 text-sm" onClick={() => setPicked(m.id)}>Add</Button>
                )}
              </div>
              {picked === m.id ? (
                <AddForm med={m} onCancel={() => setPicked(null)} onAdded={(i) => {
                  onAdded(i);
                  setPicked(null);
                  setResults((r) => r && { ...r, items: r.items.map((x) => (x.id === m.id ? { ...x, on_my_list: true } : x)) });
                }} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {results && results.items.length === 0 ? (
        <p className="mt-3">No medicine matches “{query.trim()}”.</p>
      ) : null}
      <p className="mt-4 text-sm text-ink/65">
        Can’t find it? Send the name, strength and form to OSBRONT by WhatsApp or in a spreadsheet, and we will add it to the list.
        {results && results.total > results.items.length ? ` Showing ${results.items.length} of ${results.total}; type more of the name to narrow it.` : ''}
      </p>
    </section>
  );
}
