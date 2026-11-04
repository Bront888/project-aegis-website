import { checkPassword, normalizeNigerianPhone, validEmail } from '../validation';
import { formatNaira } from '../money';

describe('phone', () => {
  it.each(['08031234567', '8031234567', '+2348031234567', '234 803 123 4567', '0803-123-4567'])('accepts %s', (v) => {
    expect(normalizeNigerianPhone(v)).toBe('+2348031234567');
  });
  it.each(['0603123456', '12345', '+2441234567890', ''])('rejects %s', (v) => {
    expect(normalizeNigerianPhone(v)).toBeNull();
  });
});

describe('email and password', () => {
  it('checks email shape', () => {
    expect(validEmail('a@b.com')).toBe(true);
    expect(validEmail('a@b')).toBe(false);
    expect(validEmail('a b@c.com')).toBe(false);
  });
  it('rejects short and email-derived passwords', () => {
    expect(checkPassword('short').ok).toBe(false);
    expect(checkPassword('chinedum123', 'chinedum@x.com').ok).toBe(false);
    expect(checkPassword('a-long-enough-one', 'x@y.com').ok).toBe(true);
  });
});

describe('money', () => {
  it('always shows two decimals', () => {
    expect(formatNaira(19990)).toContain('199.90');
    expect(formatNaira(200000)).toContain('2,000.00');
  });
});
