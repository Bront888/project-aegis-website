import { describe, expect, it } from 'vitest';
import { validContact, validTownName, waitlistBody, type Place } from '../form';

const listed: Place = { kind: 'listed', town: { id: 9, name: 'Otukpo', lga: { id: 2, name: 'Oturkpo' }, state: { id: 1, name: 'Benue' } } };
const unlisted: Place = { kind: 'unlisted', state: { id: 1, name: 'Benue' }, lga: { id: 2, name: 'Oturkpo' }, name: '  Ugbokolo  ' };

describe('waiting list form', () => {
  it('sends ids for a listed town', () => {
    expect(waitlistBody(listed, 'patient', '', false, 't')).toEqual({ state_id: 1, lga_id: 2, town_id: 9, role: 'patient', bot_token: 't' });
  });
  it('sends the typed name for an unlisted town', () => {
    expect(waitlistBody(unlisted, null, '', false, null)).toEqual({ state_id: 1, lga_id: 2, town_name: 'Ugbokolo' });
  });
  it('never sends a contact without consent', () => {
    expect(waitlistBody(listed, null, '08031234567', false, 't')).not.toHaveProperty('contact');
    expect(waitlistBody(listed, null, ' 08031234567 ', true, 't')).toMatchObject({ contact: '08031234567', consent: true });
  });
  it('checks contacts like the server', () => {
    for (const ok of ['', '0803 123 4567', '+2348031234567', '2349061234567', 'ada@example.com']) expect(validContact(ok)).toBe(true);
    for (const bad of ['12345', '0603 123 4567', '+447700900123', 'a@b', 'ada@']) expect(validContact(bad)).toBe(false);
  });
  it('checks typed town names like the server', () => {
    expect(validTownName('Ugbokolo')).toBe(true);
    expect(validTownName("Ìbàdàn-North")).toBe(true);
    for (const bad of ['x', 'Оtukpo', '123', "a'; DROP", 'a'.repeat(81)]) expect(validTownName(bad)).toBe(false);
  });
});
