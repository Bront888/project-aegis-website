export interface Ref {
  id: number;
  name: string;
}

export interface TownChoice {
  id: number;
  name: string;
  lga: Ref;
  state: Ref;
}

export interface OfferRow {
  medicine_id: number;
  name: string;
  generic_name: string | null;
  strength: string;
  dosage_form: string;
  pack: string | null;
  requires_prescription: boolean;
  category: string;
  pharmacy_id: number;
  pharmacy_name: string;
  town: string;
  town_id: number | null;
  price_kobo: number;
  stock_level: 'in' | 'low';
  is_open: boolean;
}

export interface OrderItem {
  medicine_id: number;
  medicine_name: string;
  unit_price_kobo: number;
  quantity: number;
}

export interface Order {
  id: number;
  status: 'pending' | 'processing' | 'ready_for_delivery' | 'out_for_delivery' | 'delivered' | 'rejected' | 'delivery_failed';
  prescription_required: boolean;
  delivery_address: string | null;
  delivery_town: string | null;
  items: OrderItem[] | null;
  subtotal_kobo: number | null;
  service_fee_kobo: number | null;
  delivery_fee_kobo: number | null;
  total_kobo: number | null;
  prescription_review: 'not_required' | 'pending' | 'approved' | 'rejected' | null;
  payment_allowed: boolean | null;
  /** True once a payment succeeded (patient, the order's pharmacy, admins). */
  paid?: boolean | null;
  delivery_code: string | null;
  delivery_failed_reason: string | null;
  medicine_name: string;
  quantity: number;
  /** The order's pharmacy and admins only. */
  pharmacy_payout_kobo?: number | null;
  created_at: string;
  updated_at: string;
}
