import { useCallback, useEffect, useState } from 'react';
import { readJson, writeJson } from '../lib/storage';
import type { TownChoice } from './types';

const KEY = 'osbront.town.v1';
const listeners = new Set<() => void>();

export function loadTown(): TownChoice | null {
  const t = readJson<TownChoice>(KEY);
  return t && typeof t.id === 'number' && typeof t.name === 'string' ? t : null;
}

export function saveTown(town: TownChoice | null) {
  writeJson(KEY, town);
  listeners.forEach((fn) => fn());
}

export function useTown(): [TownChoice | null, (t: TownChoice | null) => void] {
  const [town, setTown] = useState<TownChoice | null>(() => loadTown());
  const refresh = useCallback(() => setTown(loadTown()), []);
  useEffect(() => {
    listeners.add(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, [refresh]);
  return [town, saveTown];
}
