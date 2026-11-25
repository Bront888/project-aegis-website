import { describe, expect, it } from 'vitest';
import type { Order } from '../../shop/types';
import { groupByStage, koboToInput, nairaToKobo, stageOf, validAccountNumber, validCloseTime, validStock } from '../logic';

const o = (p: Partial<Order>): Order => ({ id: 1, status: 'pending', prescription_required: false, prescription_review: 'not_required',
  payment_allowed: true, paid: false, items: [], ...p } as Order);

describe('pharmacist order stages', () => {
  it('sorts orders by what to do next', () => {
    expect(stageOf(o({ prescription_review: 'pending', payment_allowed: false }))).toBe('check');
    expect(stageOf(o({}))).toBe('awaiting_payment');
    expect(stageOf(o({ paid: true }))).toBe('start');
    expect(stageOf(o({ status: 'processing' }))).toBe('preparing');
    expect(stageOf(o({ status: 'ready_for_delivery' }))).toBe('ready');
    for (const s of ['out_for_delivery', 'delivered', 'rejected', 'delivery_failed'] as const) expect(stageOf(o({ status: s }))).toBe('done');
  });
  it('groups oldest first, finished newest first', () => {
    const g = groupByStage([o({ id: 3, status: 'delivered' }), o({ id: 2, paid: true }), o({ id: 1, paid: true }), o({ id: 4, status: 'delivered' })]);
    expect(g.start.map((x) => x.id)).toEqual([1, 2]);
    expect(g.done.map((x) => x.id)).toEqual([4, 3]);
  });
});

describe('form checks', () => {
  it('converts naira to kobo exactly', () => {
    expect(nairaToKobo('1500')).toBe(150000);
    expect(nairaToKobo('1,500.5')).toBe(150050);
    expect(nairaToKobo('0.01')).toBe(1);
    expect(nairaToKobo('1000000')).toBe(100000000);
    for (const bad of ['', '0', '0.001', '1000000.01', '-5', '₦100', '1e3', 'abc']) expect(nairaToKobo(bad)).toBeNull();
    expect(koboToInput(150050)).toBe('1500.50');
    expect(koboToInput(150000)).toBe('1500');
  });
  it('checks stock, account numbers and closing time', () => {
    expect(validStock('0')).toBe(0);
    expect(validStock('100000')).toBe(100000);
    expect(validStock('100001')).toBeNull();
    expect(validStock('1.5')).toBeNull();
    expect(validAccountNumber('0123456789')).toBe(true);
    expect(validAccountNumber('12345')).toBe(false);
    expect(validCloseTime('21:30')).toBe(true);
    expect(validCloseTime('')).toBe(true);
    expect(validCloseTime('24:00')).toBe(false);
  });
});
