import { useEffect, useId, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { Skeleton } from '../ui/Skeleton';
import type { Ref, TownChoice } from './types';

const selectClass =
  'block min-h-12 w-full rounded-field border border-ink/20 bg-white px-4 text-base hover:border-ink/40 disabled:opacity-50';

/** State → LGA → Town, always from the server's lists. Nobody types a town. */
const UNLISTED = -1;

/**
 * `onUnlisted` adds a "My town isn't listed" choice (waiting list only): it
 * reports the chosen state and LGA, and the caller asks for the name.
 * Typed names are never used for orders.
 */
export function TownPicker({ onPick, value, onUnlisted }: {
  onPick: (town: TownChoice) => void;
  value?: TownChoice | null;
  onUnlisted?: (area: { state: Ref; lga: Ref } | null) => void;
}) {
  const id = useId();
  const [states, setStates] = useState<Ref[] | null>(null);
  const [lgas, setLgas] = useState<Ref[] | null>(null);
  const [towns, setTowns] = useState<Ref[] | null>(null);
  const [stateId, setStateId] = useState<number | ''>(value?.state.id ?? '');
  const [lgaId, setLgaId] = useState<number | ''>(value?.lga.id ?? '');
  const [townId, setTownId] = useState<number | ''>(value?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Ref[]>('/locations/states', { auth: false }).then(setStates, (e) => setError(errorMessage(e)));
  }, []);
  useEffect(() => {
    setLgas(null);
    if (stateId === '') return;
    api<Ref[]>(`/locations/states/${stateId}/lgas`, { auth: false }).then(setLgas, (e) => setError(errorMessage(e)));
  }, [stateId]);
  useEffect(() => {
    setTowns(null);
    if (lgaId === '') return;
    api<Ref[]>(`/locations/lgas/${lgaId}/towns`, { auth: false }).then(setTowns, (e) => setError(errorMessage(e)));
  }, [lgaId]);

  function choose(tid: number) {
    setTownId(tid);
    const state = states?.find((s) => s.id === stateId);
    const lga = lgas?.find((l) => l.id === lgaId);
    if (tid === UNLISTED) {
      if (state && lga) onUnlisted?.({ state, lga });
      return;
    }
    onUnlisted?.(null);
    const town = towns?.find((t) => t.id === tid);
    if (state && lga && town) onPick({ id: town.id, name: town.name, lga, state });
  }

  if (!states && !error) return <Skeleton className="h-12 w-full" />;
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {error ? <p role="alert" className="text-sm text-alert sm:col-span-3">{error}</p> : null}
      <div>
        <label htmlFor={`${id}-s`} className="mb-1.5 block text-sm font-semibold">State</label>
        <select id={`${id}-s`} className={selectClass} value={stateId}
          onChange={(e) => { setStateId(e.target.value ? Number(e.target.value) : ''); setLgaId(''); setTownId(''); onUnlisted?.(null); }}>
          <option value="">Choose a state</option>
          {states?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-l`} className="mb-1.5 block text-sm font-semibold">LGA</label>
        <select id={`${id}-l`} className={selectClass} value={lgaId} disabled={!lgas}
          onChange={(e) => { setLgaId(e.target.value ? Number(e.target.value) : ''); setTownId(''); onUnlisted?.(null); }}>
          <option value="">{stateId === '' ? 'Choose a state first' : lgas ? 'Choose an LGA' : 'Loading…'}</option>
          {lgas?.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-t`} className="mb-1.5 block text-sm font-semibold">Town</label>
        <select id={`${id}-t`} className={selectClass} value={townId} disabled={!towns}
          onChange={(e) => e.target.value && choose(Number(e.target.value))}>
          <option value="">{lgaId === '' ? 'Choose an LGA first' : towns ? (towns.length ? 'Choose a town' : 'No towns listed yet') : 'Loading…'}</option>
          {towns?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          {onUnlisted && towns ? <option value={UNLISTED}>My town isn’t listed</option> : null}
        </select>
      </div>
      <p className="text-xs text-ink/55 sm:col-span-3">Towns © OpenStreetMap contributors. Boundaries: GRID3, CC BY 4.0.</p>
    </div>
  );
}
