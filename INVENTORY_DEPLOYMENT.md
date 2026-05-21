# Inventory v2 — Deployment Guide

Mobile-first inventory management for ONEMISSION. All data persists in
Supabase Postgres; image storage uses a public Supabase bucket; realtime
sync uses Postgres `WAL` via `supabase-realtime`.

---

## 1. Folder structure

```
onemission-os/
├── app/
│   ├── (app)/inventory/page.tsx          # server fetch → <InventoryApp />
│   └── api/...                           # other endpoints (unchanged)
├── components/inventory/v2/
│   ├── inventory-app.tsx                 # client wrapper (state + realtime)
│   ├── inventory-stats-panel.tsx         # 4-card dashboard
│   ├── inventory-toolbar.tsx             # search + category chips + filter
│   ├── inventory-item-card.tsx           # tappable card
│   ├── inventory-form-sheet.tsx          # add/edit bottom sheet (mobile)
│   ├── inventory-image-input.tsx         # Supabase Storage upload
│   ├── inventory-empty.tsx               # empty / no-results states
│   └── inventory-fab.tsx                 # floating + button (mobile)
├── lib/
│   ├── inventory/
│   │   ├── types.ts                      # InventoryItem, Category, Stats, Form…
│   │   ├── queries.ts                    # fetchInventory / fetchCategories / stats
│   │   └── storage.ts                    # uploadInventoryImage / delete
│   ├── actions/inventory-v2.ts           # createInventoryItem / update / delete (server actions)
│   ├── hooks/use-supabase-realtime.ts    # generic realtime subscription
│   └── hooks/use-optimistic-list.ts      # local optimistic CRUD
└── supabase/migrations/
    └── 0004_inventory_v2.sql             # tables + indexes + RLS + storage + seeds
```

---

## 2. SQL schema

Run the migration in your Supabase project:

```bash
# Option A — via Supabase CLI (recommended)
supabase db push

# Option B — paste into SQL editor
# Project → SQL Editor → New Query → paste contents of:
#   supabase/migrations/0004_inventory_v2.sql
```

The migration creates:

| Table            | Purpose                                              |
| ---------------- | ---------------------------------------------------- |
| `categories`     | category metadata (name, slug, color, icon, order)   |
| `inventory`      | one row per SKU — flat model with size/color/stock   |
| `activity_logs`  | append-only audit trail for create/update/delete     |

Indexes: trigram search on `name`, btree on `sku`, `category_id`, `created_at`, partial index on active (non-archived) rows.

Triggers: `inventory.updated_at` auto-bumps on every update.

Realtime: `inventory` and `categories` are added to the `supabase_realtime` publication.

Storage: a public `inventory-images` bucket is created with policies that allow authenticated users to upload/update/delete and anyone to read.

Seeds: 7 default categories (Celana, Hoodie, Jersey, Kaos, Legging, Hijab, Aksesoris).

---

## 3. Environment setup

```bash
cp .env.example .env.local
```

Fill in (minimum required):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ey...
```

Without these, the app runs in **demo mode** — UI is fully functional, images become base64 data URLs, mutations return success but don't persist.

---

## 4. Dashboard UI

`app/(app)/inventory/page.tsx`:

1. Server-side fetches initial inventory, categories, and aggregate stats from Supabase.
2. Passes data to `<InventoryApp />` (client).
3. Client wrapper:
   - Owns optimistic state via `useOptimisticList`.
   - Subscribes to `inventory` realtime changes via `useSupabaseRealtime`.
   - Recomputes stats on every state change.
   - Renders toolbar, grid, FAB, form sheet.

---

## 5. Inventory CRUD

All mutations go through `lib/actions/inventory-v2.ts` (server actions):

- `createInventoryItem(input)` — `insert()` + audit log
- `updateInventoryItem(id, fields)` — `update().eq("id", id)` + audit log
- `deleteInventoryItem(id)` — `delete().eq("id", id)` + audit log
- `archiveInventoryItem(id)` — soft-delete (`archived_at = now()`)

Image upload goes directly from client → Supabase Storage via `lib/inventory/storage.ts`. The returned public URL is then saved on the inventory row as `image_url`.

Zod validates every payload at the server boundary before hitting Postgres.

---

## 6. Realtime sync

`useSupabaseRealtime("inventory", handler)` subscribes to all
`INSERT | UPDATE | DELETE` events. When another tab/device mutates a row:

- `INSERT` → `items.add(row)` (new card animates in)
- `UPDATE` → `items.replace(id, row)` (card re-renders with new fields)
- `DELETE` → `items.remove(id)` (card animates out)

No refresh needed. Multiple devices stay in sync within ~1 second.

---

## 7. Deployment

### Vercel (recommended)

```bash
vercel link
vercel env pull .env.local   # syncs env from Vercel project
vercel --prod
```

In the Vercel dashboard, add the env vars from `.env.example`.

### Supabase setup checklist

- [ ] Run `0004_inventory_v2.sql` in SQL Editor
- [ ] Verify `inventory-images` bucket exists and is public
- [ ] Verify RLS is **enabled** on `inventory`, `categories`, `activity_logs`
- [ ] Test realtime: open SQL Editor, run `update inventory set stock = stock + 1 where ...`, watch the app update without refresh
- [ ] Confirm auth: only authenticated users can write (login at `/login`)

---

## Mobile-first UX principles applied

- **44px min tap targets** — inputs, chips, buttons all sized for thumb reach
- **Bottom sheet** on mobile (drag-to-dismiss) → side drawer on desktop, same component
- **FAB** at bottom-right above the mobile nav for one-tap add
- **Sticky toolbar** stays visible while scrolling
- **Horizontal scroll chips** for category filter — no awkward wrap on small screens
- **Lazy-loaded images** with `loading="lazy"`
- **Camera capture** enabled on file input via `capture="environment"` (opens rear camera on phone)
- **Spring animations** via framer-motion (drag physics on the sheet)
- **Optimistic UI** — every action feels instant; failures roll back with toast
- **Empty / loading / error states** for every async surface

---

## Verification

```bash
npm run build       # all routes compile, no TS errors
npm run dev         # http://localhost:3000/inventory
```

Then test on a real phone:

1. Visit your deployed URL on mobile
2. Tap the gold `+` FAB (bottom-right)
3. Bottom sheet slides up — fill in name + stock + price
4. Tap image area → camera opens (rear lens) → snap photo → uploads to Supabase Storage
5. Tap "Buat produk" → optimistic card appears → realtime keeps everyone in sync
6. Drag down on the sheet to dismiss
