-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query
create table if not exists public.change_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text unique not null,
  company_name text not null,
  user_name text not null,
  contractor_email text,
  client_name text,
  client_emails text[] default '{}',
  scope text not null,
  lang text default 'EN',
  dialect text default 'es-MX',
  hours numeric default 0,
  hourly_rate numeric default 0,
  materials_cost numeric default 0,
  markup_pct numeric default 0,
  tax_pct numeric default 0,
  subtotal numeric not null,
  tax numeric not null,
  total numeric not null,
  status text not null default 'unpaid',
  payment_url text,
  venmo_handle text,
  cash_app_tag text,
  paid_method text,
  paid_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_change_orders_company
  on public.change_orders (company_name, created_at desc);

alter table public.change_orders enable row level security;

drop policy if exists "Allow anon read change_orders" on public.change_orders;
create policy "Allow anon read change_orders"
  on public.change_orders for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert change_orders" on public.change_orders;
create policy "Allow anon insert change_orders"
  on public.change_orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update change_orders" on public.change_orders;
create policy "Allow anon update change_orders"
  on public.change_orders for update
  to anon, authenticated
  using (true)
  with check (true);

create table if not exists public.company_subscriptions (
  id uuid primary key default gen_random_uuid(),
  company_key text unique not null,
  company_name text not null,
  contractor_email text,
  plan text not null default 'free',
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz default now()
);

alter table public.company_subscriptions enable row level security;

drop policy if exists "Allow anon read company_subscriptions" on public.company_subscriptions;
create policy "Allow anon read company_subscriptions"
  on public.company_subscriptions for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon upsert company_subscriptions" on public.company_subscriptions;
create policy "Allow anon upsert company_subscriptions"
  on public.company_subscriptions for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update company_subscriptions" on public.company_subscriptions;
create policy "Allow anon update company_subscriptions"
  on public.company_subscriptions for update
  to anon, authenticated
  using (true)
  with check (true);
