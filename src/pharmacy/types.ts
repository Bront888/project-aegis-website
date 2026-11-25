export interface InventoryItem {
  medicine_id: number;
  name: string;
  strength: string | null;
  dosage_form: string | null;
  requires_prescription: boolean;
  price_kobo: number;
  stock_quantity: number;
  is_available: boolean;
}

export interface OpenState {
  pharmacy_id: number;
  is_open: boolean;
  open_until: string | null;
  auto_close_time: string | null;
  open_changed_at: string | null;
}

export interface Bank {
  code: string;
  name: string;
}

export interface PayoutAccount {
  bank_name: string;
  account_name: string;
  account_last4: string;
  account_holder: 'business' | 'personal';
  settlement_schedule: 'auto' | 'weekly' | 'monthly' | null;
  status: 'active' | 'pending_approval';
  pending_change: { bank_name: string; account_name: string; account_last4: string; requested_at: string } | null;
}

export interface Prescription {
  id: number;
  order_id: number;
  status: 'pending_review' | 'approved' | 'rejected';
  review_notes: string | null;
}

export interface MasterMedicine {
  id: number;
  name: string;
  generic_name: string | null;
  strength: string | null;
  dosage_form: string | null;
  category: string | null;
  pack: string | null;
  requires_prescription: boolean;
  on_my_list: boolean;
}
