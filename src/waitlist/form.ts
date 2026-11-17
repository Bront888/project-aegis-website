import type { Ref, TownChoice } from '../shop/types';

export type Role = 'patient' | 'pharmacy' | 'rider';
export type Place =
  | { kind: 'listed'; town: TownChoice }
  | { kind: 'unlisted'; state: Ref; lga: Ref; name: string };

const PHONE = /^(?:\+?234|0)[789][01]\d{8}$/;
const EMAIL = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63})+$/;
const TOWN_NAME = /^[\p{Script=Latin}\p{M}0-9 .'-]{2,80}$/u;

/** Same rules as the server, so most mistakes are caught before sending. */
export function validContact(raw: string): boolean {
  const v = raw.trim();
  if (!v) return true;
  if (v.includes('@')) return v.length <= 254 && EMAIL.test(v);
  return PHONE.test(v.replace(/[\s\-().]/g, ''));
}

export function validTownName(raw: string): boolean {
  const v = raw.trim().replace(/\s+/g, ' ');
  return TOWN_NAME.test(v) && /\p{L}/u.test(v);
}

export function placeName(p: Place): string {
  return p.kind === 'listed' ? p.town.name : p.name.trim().replace(/\s+/g, ' ');
}

/** The exact body for POST /coverage/waitlist. The contact is sent only with consent. */
export function waitlistBody(p: Place, role: Role | null, contact: string, consent: boolean, token: string | null) {
  const body: Record<string, unknown> =
    p.kind === 'listed'
      ? { state_id: p.town.state.id, lga_id: p.town.lga.id, town_id: p.town.id }
      : { state_id: p.state.id, lga_id: p.lga.id, town_name: placeName(p) };
  if (role) body.role = role;
  if (contact.trim() && consent) {
    body.contact = contact.trim();
    body.consent = true;
  }
  if (token) body.bot_token = token;
  return body;
}
