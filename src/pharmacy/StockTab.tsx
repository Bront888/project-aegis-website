import { useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { formatNaira } from '../lib/money';
import { Button } from '../ui/Button';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';
import { koboToInput, nairaToKobo, validStock } from './logic';
import { AddMedicine } from './AddMedicine';
import type { InventoryItem } from './types';

function Row({ item, onSaved, onRemoved }: {
  item: InventoryItem;
  onSaved: (i: InventoryItem) => void;
  onRemoved: (id: number) => void;
}) {
  const [price, setPrice] = useState(koboToInput(item.price_kobo));
  const [stock, setStock] = useState(String(item.stock_quantity));
  const [available, setAvailable] = useState(item.is_available);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const dirty = price !== koboToInput(item.price_kobo) || stock !== String(item.stock_quantity) || available !== item.is_available;
  const label = [item.name, item.strength, item.dosage_form].filter(Boolean).join(' · ');

  async function save() {
    const kobo = nairaToKobo(price);
    const qty = validStock(stock);
    if (kobo === null) return setMsg({ ok: false, text: 'Price: use naira like 1500 or 1500.50 (up to ₦1,000,000).' });
    if (qty === null) return setMsg({ ok: false, text: 'Stock: a whole number from 0 to 100,000.' });
    setBusy(true);
    setMsg(null);
    try {
      const saved = await api<InventoryItem>(`/pharmacist/inventory/${item.medicine_id}`, {
        method: 'PUT', body: { price_kobo: kobo, stock_quantity: qty, is_available: available },
      });
      onSaved(saved);
      setMsg({ ok: true, text: 'Saved' });
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/pharmacist/inventory/${item.medicine_id}`, { method: 'DELETE' });
      onRemoved(item.medicine_id);
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
      setBusy(false);
    }
  }

  return (
    <li className="label-card p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">{label}</h3>
        <span className="text-sm text-ink/60">
          {item.requires_prescription ? 'Prescription needed' : 'No prescription'}
          {item.stock_quantity <= 5 ? ' · Few left' : ''}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Price (₦)</span>
          <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} maxLength={13}
            className="min-h-11 rounded-field border border-ink/25 bg-white px-3 text-base" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">In stock</span>
          <input inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} maxLength={6}
            className="min-h-11 rounded-field border border-ink/25 bg-white px-3 text-base" />
        </label>
        <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm sm:col-span-1">
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} className="size-5 accent-[var(--color-rx)]" />
          Selling now
        </label>
        <Button className="col-span-2 min-h-11 sm:col-span-1" busy={busy} disabled={!dirty} onClick={save}>Save</Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        {msg ? <span role={msg.ok ? 'status' : 'alert'} className={msg.ok ? 'text-cleared' : 'text-alert'}>{msg.text}</span> : null}
        <span className="text-ink/60">Now {formatNaira(item.price_kobo)}, {item.stock_quantity} in stock</span>
        {confirmRemove ? (
          <span className="ml-auto flex items-center gap-2">
            Remove from your list?
            <button type="button" className="font-semibold text-alert underline" onClick={remove} disabled={busy}>Yes, remove</button>
            <button type="button" className="font-semibold underline" onClick={() => setConfirmRemove(false)}>No</button>
          </span>
        ) : (
          <button type="button" className="ml-auto font-semibold text-ink/70 underline" onClick={() => setConfirmRemove(true)}>Remove</button>
        )}
      </div>
    </li>
  );
}

export function StockTab() {
  const [items, setItems] = useState<InventoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api<InventoryItem[]>('/pharmacist/inventory').then(setItems, (e) => setError(errorMessage(e)));
  }, []);

  const shown = items?.filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase())) ?? null;

  return (
    <div>
      <p className="text-ink/72">
        Set your own price and stock for each medicine on your list.
      </p>
      <AddMedicine onAdded={(i) => setItems((all) => [...(all ?? []).filter((x) => x.medicine_id !== i.medicine_id), i]
        .sort((a, b) => a.name.localeCompare(b.name)))} />
      {error ? <p role="alert" className="mt-4 text-alert">{error}</p> : null}
      {items && items.length > 6 ? (
        <input type="search" placeholder="Find a medicine" value={search} onChange={(e) => setSearch(e.target.value)}
          className="mt-5 min-h-12 w-full rounded-field border border-ink/25 bg-white px-4" aria-label="Find a medicine" />
      ) : null}
      {!items && !error ? (
        <LoadingRegion label="Loading stock">
          <div className="mt-5 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-[22px]" />)}</div>
        </LoadingRegion>
      ) : null}
      {items && items.length === 0 ? <p className="mt-6 font-medium">No medicines on your list yet. Use “Add a medicine” to add your first ones.</p> : null}
      <ul className="mt-5 space-y-3">
        {shown?.map((i) => (
          <Row key={i.medicine_id} item={i}
            onSaved={(s) => setItems((all) => all?.map((x) => (x.medicine_id === s.medicine_id ? s : x)) ?? null)}
            onRemoved={(id) => setItems((all) => all?.filter((x) => x.medicine_id !== id) ?? null)} />
        ))}
      </ul>
    </div>
  );
}
