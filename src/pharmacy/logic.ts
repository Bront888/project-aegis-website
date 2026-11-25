import type { Order } from '../shop/types';

export type Stage = 'check' | 'awaiting_payment' | 'start' | 'preparing' | 'ready' | 'done';

/** What the pharmacist has to do next with an order. */
export function stageOf(o: Order): Stage {
  if (o.status === 'pending') {
    if (o.prescription_review === 'pending') return 'check';
    return o.paid ? 'start' : 'awaiting_payment';
  }
  if (o.status === 'processing') return 'preparing';
  if (o.status === 'ready_for_delivery') return 'ready';
  return 'done';
}

export const STAGES: { stage: Stage; title: string; hint: string }[] = [
  { stage: 'check', title: 'Check the prescription', hint: 'The patient pays only after you approve it.' },
  { stage: 'start', title: 'Paid: start preparing', hint: 'Payment is in. Confirm and start packing.' },
  { stage: 'preparing', title: 'Preparing', hint: 'Mark each one ready when it is packed and sealed.' },
  { stage: 'ready', title: 'Waiting for a rider', hint: 'A rider collects it from your counter.' },
  { stage: 'awaiting_payment', title: 'Waiting for the patient to pay', hint: 'Nothing to do yet.' },
];

export function groupByStage(orders: Order[]): Record<Stage, Order[]> {
  const out: Record<Stage, Order[]> = { check: [], awaiting_payment: [], start: [], preparing: [], ready: [], done: [] };
  for (const o of [...orders].sort((a, b) => a.id - b.id)) out[stageOf(o)].push(o);
  out.done.reverse();
  return out;
}

const NAIRA = /^(\d{1,7})(?:\.(\d{1,2}))?$/;
export const MAX_PRICE_KOBO = 100_000_000;

/** "1500" or "1,500.50" -> kobo, exactly (no floating point). null if invalid. */
export function nairaToKobo(raw: string): number | null {
  const m = NAIRA.exec(raw.trim().replace(/,/g, ''));
  if (!m) return null;
  const kobo = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return kobo >= 1 && kobo <= MAX_PRICE_KOBO ? kobo : null;
}

export function koboToInput(kobo: number): string {
  const n = Math.floor(kobo / 100);
  const k = kobo % 100;
  return k ? `${n}.${String(k).padStart(2, '0')}` : String(n);
}

export function validStock(raw: string): number | null {
  if (!/^\d{1,6}$/.test(raw.trim())) return null;
  const n = Number(raw.trim());
  return n <= 100_000 ? n : null;
}

export function validAccountNumber(raw: string): boolean {
  return /^\d{10}$/.test(raw.trim());
}

/** "21:30" (24-hour) or "" for no auto-close. */
export function validCloseTime(raw: string): boolean {
  return raw === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(raw);
}
