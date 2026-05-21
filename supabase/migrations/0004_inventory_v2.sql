-- ─── 0004: Mobile-first Inventory v2 ─────────────────────────────────────────
-- New flat inventory model: one row per SKU.
-- Tables: categories, inventory, activity_logs
-- Storage: inventory-images bucket (public read, authenticated write)
-- RLS: authenticated users have full read/write (single-tenant brand app)

-- ── Extensions ──────────────────────────────────────────────────────────────
create extension if not exists pg_trgm;
create extension if not exists "uuid-ossp";

-- ── Helper: updated_at trigger ──────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── categories ──────────────────────────────────────────────────────────────
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  slug        text not null unique,
  color       text,
  icon        text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists categories_sort_idx on public.categories(sort_order);

-- ── inventory ───────────────────────────────────────────────────────────────
create table if not exists public.inventory (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  sku             text not null unique,
  category_id     uuid references public.categories(id) on delete set null,
  size            text,
  color           text,
  color_hex       text,
  stock           integer not null default 0 check (stock >= 0),
  cost_price      numeric(12,2) not null default 0 check (cost_price >= 0),
  selling_price   numeric(12,2) not null default 0 check (selling_price >= 0),
  image_url       text,
  description     text,
  archived_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists inventory_category_idx     on public.inventory(category_id);
create index if not exists inventory_sku_idx          on public.inventory(sku);
create index if not exists inventory_name_trgm_idx    on public.inventory using gin (name gin_trgm_ops);
create index if not exists inventory_created_idx      on public.inventory(created_at desc);
create index if not exists inventory_stock_idx        on public.inventory(stock);
create index if not exists inventory_archived_idx     on public.inventory(archived_at) where archived_at is null;

drop trigger if exists inventory_updated_at on public.inventory;
create trigger inventory_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

-- ── activity_logs ───────────────────────────────────────────────────────────
create table if not exists public.activity_logs (
  id           uuid primary key default gen_random_uuid(),
  entity_type  text not null,
  entity_id    uuid not null,
  action       text not null check (action in ('create','update','delete','stock_in','stock_out')),
  changes      jsonb,
  actor_id     uuid,
  actor_label  text,
  created_at   timestamptz not null default now()
);

create index if not exists activity_logs_entity_idx  on public.activity_logs(entity_type, entity_id, created_at desc);
create index if not exists activity_logs_created_idx on public.activity_logs(created_at desc);

-- ── Row Level Security ──────────────────────────────────────────────────────
alter table public.categories     enable row level security;
alter table public.inventory      enable row level security;
alter table public.activity_logs  enable row level security;

drop policy if exists "auth_read_categories"  on public.categories;
drop policy if exists "auth_write_categories" on public.categories;
drop policy if exists "auth_read_inventory"   on public.inventory;
drop policy if exists "auth_write_inventory"  on public.inventory;
drop policy if exists "auth_read_logs"        on public.activity_logs;
drop policy if exists "auth_write_logs"       on public.activity_logs;

create policy "auth_read_categories"  on public.categories     for select using (auth.role() = 'authenticated');
create policy "auth_write_categories" on public.categories     for all    using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "auth_read_inventory"   on public.inventory      for select using (auth.role() = 'authenticated');
create policy "auth_write_inventory"  on public.inventory      for all    using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "auth_read_logs"        on public.activity_logs  for select using (auth.role() = 'authenticated');
create policy "auth_write_logs"       on public.activity_logs  for insert with check (auth.role() = 'authenticated');

-- ── Realtime publication (for postgres_changes) ─────────────────────────────
alter publication supabase_realtime add table public.inventory;
alter publication supabase_realtime add table public.categories;

-- ── Storage bucket: inventory-images (public read) ──────────────────────────
insert into storage.buckets (id, name, public)
values ('inventory-images', 'inventory-images', true)
on conflict (id) do update set public = true;

drop policy if exists "auth_upload_inventory_images" on storage.objects;
drop policy if exists "auth_update_inventory_images" on storage.objects;
drop policy if exists "auth_delete_inventory_images" on storage.objects;
drop policy if exists "public_read_inventory_images" on storage.objects;

create policy "public_read_inventory_images" on storage.objects for select
  using (bucket_id = 'inventory-images');

create policy "auth_upload_inventory_images" on storage.objects for insert
  with check (bucket_id = 'inventory-images' and auth.role() = 'authenticated');

create policy "auth_update_inventory_images" on storage.objects for update
  using (bucket_id = 'inventory-images' and auth.role() = 'authenticated');

create policy "auth_delete_inventory_images" on storage.objects for delete
  using (bucket_id = 'inventory-images' and auth.role() = 'authenticated');

-- ── Seed default categories ─────────────────────────────────────────────────
insert into public.categories (name, slug, color, icon, sort_order) values
  ('Celana',      'celana',      '#60a5fa', 'pants',  1),
  ('Hoodie',      'hoodie',      '#a78bfa', 'shirt',  2),
  ('Jersey',      'jersey',      '#f97316', 'shirt',  3),
  ('Kaos',        'kaos',        '#22c55e', 'shirt',  4),
  ('Legging',     'legging',     '#06b6d4', 'pants',  5),
  ('Hijab',       'hijab',       '#fbbf24', 'crown',  6),
  ('Aksesoris',   'aksesoris',   '#737373', 'star',   7)
on conflict (slug) do nothing;
