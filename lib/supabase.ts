import { createClient, SupabaseClient } from "@supabase/supabase-js";

export interface ChangeOrderRecord {
  id?: string;
  order_id: string;
  company_name: string;
  user_name: string;
  contractor_email?: string;
  client_name?: string;
  client_emails?: string[];
  scope: string;
  lang?: string;
  dialect?: string;
  hours?: number;
  hourly_rate?: number;
  materials_cost?: number;
  markup_pct?: number;
  tax_pct?: number;
  subtotal: number;
  tax: number;
  total: number;
  status: "unpaid" | "paid";
  payment_url?: string | null;
  venmo_handle?: string;
  cash_app_tag?: string;
  paid_method?: string | null;
  paid_at?: string | null;
  created_at?: string;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }

  return cachedClient;
}
