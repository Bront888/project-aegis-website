import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Owner rule (23 Nov): no PCN logo, licence number or "registered" claim
 * anywhere on the site until OSBRONT's PCN licence is actually issued.
 * When it is, the licence block replaces this test.
 */
const BANNED = [
  /\bPCN\b/i,
  /pharmacy council/i,
  /licen[cs]e (number|no\.?)\b/i,
  /\b(PCN|NAFDAC)[- ]?(registered|licensed|approved)\b/i,
  /\bregistered with\b/i,
  /\b(we are|osbront is) (licensed|registered|accredited)\b/i,
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|html|css|svg|json|txt)$/.test(name) ? [p] : [];
  });
}

describe('no licence or registration claims before the PCN licence is issued', () => {
  const targets = [...files('src'), ...files('public'), 'index.html'];
  it.each(targets)('%s', (file) => {
    const text = readFileSync(file, 'utf8');
    for (const re of BANNED) expect(text, `${file} matches ${re}`).not.toMatch(re);
  });
  it('has no PCN image files', () => {
    expect(files('public').filter((f) => /pcn|council|licen/i.test(f))).toEqual([]);
  });
});
