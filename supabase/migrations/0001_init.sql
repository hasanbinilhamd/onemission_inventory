-- ONEMISSION OS — Initial schema
-- Run this in Supabase SQL Editor (Project → SQL Editor → New Query → paste → Run)

-- ============= EXTENSIONS =============
create extension if not exists "uuid-ossp";

-- ============= ENUMS =============
do $$ begin
  create type channel_type as enum ('instagram','tiktok','shopee','whatsapp','event','school','web');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('paid','pending','shipped','delivered','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type stock_movement_type as enum ('in','out','adjustment');
exception when duplicate_object then null; end $$;

do $$ begin
  create type expense_category as enum ('production','marketing','ops','admin','other');
exception when duplicate_object then null; end $$;

-- ============= PROFILES =============
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  role text default 'owner',
  created_at timestamptz default now()
);

-- ============= PRODUCTS =============
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  sku text unique not null,
  name text not null,
  category text,
  base_price bigint not null default 0,
  cost_price bigint not null default 0,
  image_url text,
  image_color text,
  archived_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists product_variants (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  size text not null,
  color text not null,
  color_hex text,
  sku_variant text unique not null,
  current_stock integer not null default 0,
  avg_cost bigint not null default 0,
  reorder_point integer default 20,
  lead_time_days integer default 14,
  units_sold_30d integer default 0,
  created_at timestamptz default now()
);

create index if not exists idx_variants_product on product_variants(product_id);

-- ============= STOCK MOVEMENTS (append-only) =============
create table if not exists stock_movements (
  id uuid primary key default uuid_generate_v4(),
  variant_id uuid not null references product_variants(id),
  type stock_movement_type not null,
  quantity integer not null,
  unit_cost bigint default 0,
  reason text,
  channel channel_type,
  created_at timestamptz default now(),
  created_by uuid references auth.users(id)
);

create index if not exists idx_stock_mov_variant on stock_movements(variant_id, created_at desc);

-- ============= CUSTOMERS =============
create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  phone text,
  instagram text,
  city text,
  channel_origin channel_type,
  total_orders integer default 0,
  lifetime_value bigint default 0,
  first_order_at timestamptz,
  last_order_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists idx_customers_phone on customers(phone);

-- ============= ORDERS =============
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text unique not null,
  channel channel_type not null,
  customer_id uuid references customers(id),
  customer_name text,
  total_amount bigint not null default 0,
  shipping_cost bigint default 0,
  discount bigint default 0,
  items_count integer default 0,
  status order_status default 'paid',
  created_at timestamptz default now(),
  created_by uuid references auth.users(id)
);

create index if not exists idx_orders_channel on orders(channel, created_at desc);
create index if not exists idx_orders_created on orders(created_at desc);

create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid not null references product_variants(id),
  quantity integer not null,
  unit_price bigint not null,
  unit_cost_snapshot bigint not null,
  product_name text,
  variant_label text
);

create index if not exists idx_order_items_order on order_items(order_id);

-- ============= EXPENSES =============
create table if not exists expenses (
  id uuid primary key default uuid_generate_v4(),
  category expense_category not null,
  amount bigint not null,
  description text,
  date date not null default current_date,
  paid_by text,
  created_at timestamptz default now(),
  created_by uuid references auth.users(id)
);

create index if not exists idx_expenses_date on expenses(date desc);

-- ============= CASH ACCOUNTS =============
create table if not exists cash_accounts (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text default 'bank',
  balance bigint default 0,
  created_at timestamptz default now()
);

create table if not exists cash_transactions (
  id uuid primary key default uuid_generate_v4(),
  account_id uuid not null references cash_accounts(id),
  type text not null check (type in ('in','out','transfer')),
  amount bigint not null,
  category text,
  related_order_id uuid references orders(id),
  related_expense_id uuid references expenses(id),
  date date default current_date,
  created_at timestamptz default now()
);

-- ============= MASTER DATABASE =============
create table if not exists suppliers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category text,
  city text,
  contact_person text,
  status text default 'active',
  notes text,
  created_at timestamptz default now()
);

create table if not exists athletes (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  sport text,
  city text,
  status text default 'active',
  performance_score integer default 0,
  created_at timestamptz default now()
);

create table if not exists schools (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text,
  city text,
  students_count integer default 0,
  partnership_status text default 'exploring',
  created_at timestamptz default now()
);

create table if not exists events (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text,
  date date,
  location text,
  status text default 'upcoming',
  created_at timestamptz default now()
);

create table if not exists campaigns (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  channel channel_type,
  budget bigint default 0,
  spent bigint default 0,
  revenue bigint default 0,
  status text default 'draft',
  start_date date,
  end_date date,
  created_at timestamptz default now()
);

-- ============= STRATEGIC PLANNING =============
create table if not exists okrs (
  id uuid primary key default uuid_generate_v4(),
  objective text not null,
  quarter text,
  confidence integer default 50,
  created_at timestamptz default now()
);

create table if not exists key_results (
  id uuid primary key default uuid_generate_v4(),
  okr_id uuid not null references okrs(id) on delete cascade,
  text text not null,
  progress integer default 0,
  target text,
  created_at timestamptz default now()
);

create table if not exists kpis (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  current_value bigint default 0,
  target_value bigint default 0,
  unit text,
  trend text,
  delta numeric default 0
);

create table if not exists roadmap_items (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  status text default 'idea',
  launch_date date,
  category text,
  created_at timestamptz default now()
);

-- ============= AI INSIGHTS =============
create table if not exists ai_insights (
  id uuid primary key default uuid_generate_v4(),
  type text,
  title text not null,
  description text,
  severity text default 'info',
  related_module text,
  created_at timestamptz default now(),
  dismissed_at timestamptz,
  acted_on_at timestamptz
);

-- ============= AUDIT LOG =============
create table if not exists audit_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  diff jsonb,
  created_at timestamptz default now()
);

-- ============= ROW LEVEL SECURITY =============
-- Simple: any authenticated user can do anything (good for solo founder).
-- Tighten later when team grows.

alter table profiles enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table stock_movements enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table expenses enable row level security;
alter table cash_accounts enable row level security;
alter table cash_transactions enable row level security;
alter table suppliers enable row level security;
alter table athletes enable row level security;
alter table schools enable row level security;
alter table events enable row level security;
alter table campaigns enable row level security;
alter table okrs enable row level security;
alter table key_results enable row level security;
alter table kpis enable row level security;
alter table roadmap_items enable row level security;
alter table ai_insights enable row level security;
alter table audit_log enable row level security;

-- All authenticated users full access (Phase 1 simplification)
do $$ declare t text;
begin
  for t in select tablename from pg_tables where schemaname='public' and tablename in (
    'profiles','products','product_variants','stock_movements','customers','orders','order_items',
    'expenses','cash_accounts','cash_transactions','suppliers','athletes','schools','events',
    'campaigns','okrs','key_results','kpis','roadmap_items','ai_insights','audit_log'
  )
  loop
    execute format('drop policy if exists "auth read %s" on %I', t, t);
    execute format('drop policy if exists "auth write %s" on %I', t, t);
    execute format('create policy "auth read %s" on %I for select to authenticated using (true)', t, t);
    execute format('create policy "auth write %s" on %I for all to authenticated using (true) with check (true)', t, t);
  end loop;
end $$;

-- Auto-create profile on user signup
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Trigger: auto-update product_variants.units_sold_30d (simple version: recalc on order_item insert)
-- Simplification: not auto-updated; we recalc in app code or via cron. Skip for now.

-- Trigger: deduct stock on order_item insert
create or replace function deduct_stock_on_order()
returns trigger
language plpgsql
as $$
begin
  update product_variants
    set current_stock = current_stock - new.quantity
  where id = new.variant_id;

  insert into stock_movements (variant_id, type, quantity, reason)
  values (new.variant_id, 'out', new.quantity, 'Order ' || new.order_id);

  return new;
end;
$$;

drop trigger if exists trg_deduct_stock on order_items;
create trigger trg_deduct_stock
  after insert on order_items
  for each row execute procedure deduct_stock_on_order();
