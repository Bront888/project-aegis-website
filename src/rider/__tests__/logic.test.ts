import { describe, expect, it } from 'vitest';
import { cleanCode, payoutDate, telHref } from '../logic';

describe('rider helpers', () => {
  it('accepts only a 4-digit code', () => {
    expect(cleanCode('1234')).toBe('1234');
    expect(cleanCode(' 12 34 ')).toBe('1234');
    for (const bad of ['', '123', '12345', 'abcd', '12a4']) expect(cleanCode(bad)).toBeNull();
  });
  it('builds a tel link only for real-looking numbers', () => {
    expect(telHref('+2348031234567')).toBe('tel:+2348031234567');
    expect(telHref('0803 123 4567')).toBe('tel:08031234567');
    for (const bad of [null, '', 'pat@x.com', 'javascript:alert(1)', '12']) expect(telHref(bad)).toBeNull();
  });
  it('formats the payout date', () => {
    expect(payoutDate('2026-12-28')).toBe('28 December');
  });
});
