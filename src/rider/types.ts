export interface Job {
  order_id: number;
  status: string;
  pickup: { pharmacy_id: number; name: string; street_address: string | null; town: string | null };
  delivery_town: string | null;
  delivery_town_id: number | null;
  earning_kobo: number;
  created_at: string | null;
}

export interface Balance {
  balance_kobo: number;
  earned_this_month_kobo: number;
  next_payout_date: string;
}
