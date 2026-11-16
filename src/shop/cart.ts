import { useCallback, useEffect, useState } from 'react';
import { readJson, writeJson } from '../lib/storage';
import type { OfferRow } from './types';

// The cart lives in this browser only. Prices here are for display: checkout
// sends medicine ids and quantities, and the server prices the order again.
export interface CartLine {
  medicine_id: number;
  name: string;
  strength: string;
  pack: string | null;
  price_kobo: number;
  requires_prescription: boolean;
  quantity: number;
}

export interface Cart {
  pharmacy_id: number;
  pharmacy_name: string;
  lines: CartLine[];
}

const KEY = 'osbront.cart.v1';
export const MAX_QTY = 20;
export const MAX_LINES = 30;
const listeners = new Set<() => void>();

export function loadCart(): Cart | null {
  const cart = readJson<Cart>(KEY);
  if (!cart || typeof cart.pharmacy_id !== 'number' || !Array.isArray(cart.lines)) return null;
  return cart.lines.length ? cart : null;
}

function save(cart: Cart | null) {
  writeJson(KEY, cart && cart.lines.length ? cart : null);
  listeners.forEach((fn) => fn());
}

/** Add one offer. A cart holds one pharmacy; another pharmacy needs `replace`. */
export function addToCart(offer: OfferRow, replace = false): 'added' | 'other_pharmacy' | 'full' {
  let cart = loadCart();
  if (cart && cart.pharmacy_id !== offer.pharmacy_id) {
    if (!replace) return 'other_pharmacy';
    cart = null;
  }
  cart ??= { pharmacy_id: offer.pharmacy_id, pharmacy_name: offer.pharmacy_name, lines: [] };
  const line = cart.lines.find((l) => l.medicine_id === offer.medicine_id);
  if (line) line.quantity = Math.min(MAX_QTY, line.quantity + 1);
  else {
    if (cart.lines.length >= MAX_LINES) return 'full';
    cart.lines.push({
      medicine_id: offer.medicine_id, name: offer.name, strength: offer.strength, pack: offer.pack,
      price_kobo: offer.price_kobo, requires_prescription: offer.requires_prescription, quantity: 1,
    });
  }
  save(cart);
  return 'added';
}

export function setQuantity(medicineId: number, quantity: number) {
  const cart = loadCart();
  if (!cart) return;
  cart.lines = cart.lines
    .map((l) => (l.medicine_id === medicineId ? { ...l, quantity: Math.max(0, Math.min(MAX_QTY, quantity)) } : l))
    .filter((l) => l.quantity > 0);
  save(cart);
}

export function clearCart() {
  save(null);
}

export function useCart(): Cart | null {
  const [cart, setCart] = useState<Cart | null>(() => loadCart());
  const refresh = useCallback(() => setCart(loadCart()), []);
  useEffect(() => {
    listeners.add(refresh);
    window.addEventListener('storage', refresh);
    return () => {
      listeners.delete(refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [refresh]);
  return cart;
}

export function cartCount(cart: Cart | null): number {
  return cart ? cart.lines.reduce((n, l) => n + l.quantity, 0) : 0;
}
