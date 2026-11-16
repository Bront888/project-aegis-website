import { addToCart, clearCart, loadCart, setQuantity } from '../cart';
import { isPaystackUrl } from '../pay';
import type { OfferRow } from '../types';

const offer = (over: Partial<OfferRow> = {}): OfferRow => ({
  medicine_id: 1, name: 'Paracetamol', generic_name: null, strength: '500mg', dosage_form: 'Tablet', pack: null,
  requires_prescription: false, category: 'Pain', pharmacy_id: 10, pharmacy_name: 'Alpha', town: 'Otukpo',
  town_id: 1, price_kobo: 50000, stock_level: 'in', is_open: true, ...over,
});

beforeEach(() => clearCart());

it('only opens Paystack pages over https', () => {
  expect(isPaystackUrl('https://checkout.paystack.com/abc')).toBe(true);
  expect(isPaystackUrl('https://paystack.com/pay/x')).toBe(true);
  expect(isPaystackUrl('http://checkout.paystack.com/abc')).toBe(false);
  expect(isPaystackUrl('https://paystack.com.evil.example/x')).toBe(false);
  expect(isPaystackUrl('https://evilpaystack.com/x')).toBe(false);
  expect(isPaystackUrl('javascript:alert(1)')).toBe(false);
});

it('keeps one pharmacy per cart', () => {
  expect(addToCart(offer())).toBe('added');
  expect(addToCart(offer())).toBe('added');
  expect(loadCart()!.lines[0].quantity).toBe(2);
  expect(addToCart(offer({ pharmacy_id: 11, medicine_id: 2 }))).toBe('other_pharmacy');
  expect(loadCart()!.pharmacy_id).toBe(10);
  expect(addToCart(offer({ pharmacy_id: 11, medicine_id: 2 }), true)).toBe('added');
  expect(loadCart()!.pharmacy_id).toBe(11);
});

it('caps quantity and removes a line at zero', () => {
  addToCart(offer());
  setQuantity(1, 99);
  expect(loadCart()!.lines[0].quantity).toBe(20);
  setQuantity(1, 0);
  expect(loadCart()).toBeNull();
});
