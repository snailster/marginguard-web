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

export interface ContractorProfileRecord {
  email: string;
  auth_user_id?: string | null;
  company_name: string;
  user_name: string;
  avatar_url?: string | null;
  hourly_rate?: number;
  markup_pct?: number;
  tax_pct?: number;
  stripe_account_id?: string | null;
  venmo_handle?: string | null;
  cash_app_tag?: string | null;
  plan?: "free" | "pro";
  updated_at?: string;
}

let cachedServerClient: SupabaseClient | null = null;
let cachedBrowserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  if (!cachedServerClient) {
    cachedServerClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }

  return cachedServerClient;
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  if (!cachedBrowserClient) {
    cachedBrowserClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedBrowserClient;
}
