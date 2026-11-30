export type FailReason = 'no_answer' | 'not_home' | 'refused' | 'wrong_address';

export const FAIL_REASONS: { value: FailReason; label: string }[] = [
  { value: 'no_answer', label: 'The patient did not answer my calls' },
  { value: 'not_home', label: 'Nobody was at the address' },
  { value: 'refused', label: 'The patient refused the package' },
  { value: 'wrong_address', label: 'The address was wrong or could not be found' },
];

/** The patient's 4-digit delivery code, typed with or without spaces. */
export function cleanCode(raw: string): string | null {
  const v = raw.replace(/\s/g, '');
  return /^\d{4}$/.test(v) ? v : null;
}

/** A tel: link only for a plausible phone number (digits, optional leading +). */
export function telHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const v = phone.replace(/[\s()-]/g, '');
  return /^\+?\d{7,15}$/.test(v) ? `tel:${v}` : null;
}

export function payoutDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' });
}
