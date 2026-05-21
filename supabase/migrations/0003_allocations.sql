-- Financial allocation plans
create table if not exists public.allocation_plans (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default 'Default',
  is_default    boolean not null default false,
  created_by    uuid references auth.users on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.allocation_slices (
  id            uuid primary key default gen_random_uuid(),
  plan_id       uuid not null references public.allocation_plans on delete cascade,
  key           text not null,
  label         text not null,
  pct           numeric(5,2) not null check (pct >= 0 and pct <= 100),
  color         text not null default '#d4a843',
  description   text,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);

-- Allocation records (actual allocation events)
create table if not exists public.allocation_records (
  id            uuid primary key default gen_random_uuid(),
  plan_id       uuid references public.allocation_plans on delete set null,
  period_label  text not null,           -- e.g. "May 2026"
  net_profit    numeric(15,2) not null,
  slices        jsonb not null default '[]'::jsonb,  -- snapshot of allocation at time of record
  created_by    uuid references auth.users on delete set null,
  created_at    timestamptz not null default now()
);

-- HPP calculation history
create table if not exists public.hpp_calculations (
  id              uuid primary key default gen_random_uuid(),
  product_name    text,
  yuan_price      numeric(10,2) not null,
  yuan_to_idr     int not null,
  weight_grams    int not null,
  shipping_rate   int not null,
  local_costs     numeric(10,2) not null default 0,
  qty             int not null default 1,
  hpp_per_unit    numeric(12,2) not null,
  sell_price      numeric(12,2),
  margin_pct      numeric(5,2),
  created_by      uuid references auth.users on delete set null,
  created_at      timestamptz not null default now()
);

-- RLS
alter table public.allocation_plans   enable row level security;
alter table public.allocation_slices  enable row level security;
alter table public.allocation_records enable row level security;
alter table public.hpp_calculations   enable row level security;

create policy "auth users can manage allocation_plans"
  on public.allocation_plans for all
  using  (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "auth users can manage allocation_slices"
  on public.allocation_slices for all
  using  (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "auth users can manage allocation_records"
  on public.allocation_records for all
  using  (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "auth users can manage hpp_calculations"
  on public.hpp_calculations for all
  using  (auth.uid() is not null)
  with check (auth.uid() is not null);

-- Seed default allocation plan
insert into public.allocation_plans (id, name, is_default) values
  ('00000000-0000-0000-0000-000000000001', 'ONEMISSION Default', true);

insert into public.allocation_slices (plan_id, key, label, pct, color, description, sort_order) values
  ('00000000-0000-0000-0000-000000000001', 'owner',     'Owner Take',    30, '#d4a843', 'Gaji dan kompensasi pemilik', 1),
  ('00000000-0000-0000-0000-000000000001', 'investor',  'Investor',      10, '#60a5fa', 'Return ke investor aktif', 2),
  ('00000000-0000-0000-0000-000000000001', 'salary',    'Gaji Tim',      15, '#a78bfa', 'Gaji karyawan & freelancer', 3),
  ('00000000-0000-0000-0000-000000000001', 'marketing', 'Marketing',     10, '#f97316', 'Ads, atlet, campaign', 4),
  ('00000000-0000-0000-0000-000000000001', 'product',   'Product Dev',   12, '#22c55e', 'R&D, sampling, bahan baru', 5),
  ('00000000-0000-0000-0000-000000000001', 'savings',   'Savings',        5, '#06b6d4', 'Dana tabungan & darurat', 6),
  ('00000000-0000-0000-0000-000000000001', 'assets',    'Company Assets', 5, '#84cc16', 'Aset & peralatan bisnis', 7),
  ('00000000-0000-0000-0000-000000000001', 'ops',       'Ops Reserve',    8, '#737373', 'Biaya operasional & buffer', 8),
  ('00000000-0000-0000-0000-000000000001', 'zakat',     'Zakat',          5, '#fbbf24', 'Kewajiban zakat bisnis', 9);
