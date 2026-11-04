const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validEmail(value: string): boolean {
  return value.length <= 254 && EMAIL.test(value.trim());
}

/** Accepts 08012345678, 8012345678 or +2348012345678. Returns +234... or null. */
export function normalizeNigerianPhone(value: string): string | null {
  const digits = value.replace(/[\s()-]/g, '');
  let national: string;
  if (/^\+234\d{10}$/.test(digits)) national = digits.slice(4);
  else if (/^234\d{10}$/.test(digits)) national = digits.slice(3);
  else if (/^0\d{10}$/.test(digits)) national = digits.slice(1);
  else if (/^\d{10}$/.test(digits)) national = digits;
  else return null;
  return /^[789]\d{9}$/.test(national) ? `+234${national}` : null;
}

export interface PasswordCheck {
  ok: boolean;
  problems: string[];
}

export function checkPassword(value: string, email = ''): PasswordCheck {
  const problems: string[] = [];
  if (value.length < 8) problems.push('Use at least 8 characters.');
  if (value.length > 128) problems.push('Use at most 128 characters.');
  if (/^(.)\1+$/.test(value)) problems.push('Use more than one repeated character.');
  const local = email.split('@')[0]?.toLowerCase();
  if (local && local.length >= 4 && value.toLowerCase().includes(local)) {
    problems.push('Do not include your email name in your password.');
  }
  return { ok: problems.length === 0, problems };
}
