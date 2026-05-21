# ONEMISSION OS

Internal Operating System for ONEMISSION sportswear brand. Built as a calm, premium command center for inventory, finance, AI insights, master database, and strategic planning.

## Tech

- Next.js 16 (App Router) + React 19 + TypeScript
- TailwindCSS 4
- Framer Motion (animations)
- Recharts (data viz)
- lucide-react (icons)

## Run lokal

```bash
cd /Users/hassan/onemission-os
npm run dev
```

Buka http://localhost:3000

## Modul

| Route | Modul | Fungsi |
|---|---|---|
| `/dashboard` | Mission Control | Hero revenue, today's story AI, momentum chart, insights, alerts |
| `/inventory` | Smart Inventory | Product grid, stock status indicators, margin tracker |
| `/finance` | Financial System | Money story, P&L breakdown, health indicators, channel revenue, expenses |
| `/ai` | AI Business Brain | Chat panel, scale-up readiness check, insight library |
| `/database` | Master Database | Suppliers, athletes, schools, events, campaigns, customers |
| `/planning` | Strategic Planning | Vision 2030, KPIs, OKRs, product roadmap |

## Struktur folder

```
app/
  (app)/                 # Route group dengan sidebar layout
    dashboard/page.tsx   # Mission Control
    inventory/page.tsx
    finance/page.tsx
    ai/page.tsx
    database/page.tsx
    planning/page.tsx
    layout.tsx           # Sidebar + topbar + mobile nav
  layout.tsx             # Root (font, theme provider)
  page.tsx               # Redirect to /dashboard

components/
  ui/                    # Card, Button, Badge, Sparkline
  layout/                # Sidebar, Topbar, MobileNav
  dashboard/             # Mission Control widgets
  inventory/             # Product grid, stats
  finance/               # P&L, cash, channels, expenses, health
  ai/                    # Chat panel, scale-up readiness
  database/              # Tabbed list views
  planning/              # Vision board, OKRs, KPIs, roadmap
  theme-provider.tsx     # Light/dark mode

lib/
  formulas.ts            # Business logic — HPP, profit, indicators, scale-up
  mock-data.ts           # Realistic Indonesian sportswear sample data
  types.ts               # All entity types
  utils.ts               # cn(), formatIDR(), formatRelativeTime(), etc
```

## Business logic terpasang (`lib/formulas.ts`)

- `calculateReorderPoint()` — `(avg daily sales × lead time) + safety stock (7 hari)`
- `calculateDaysOfStock()` — `current_stock / avg daily sales 30d`
- `getStockStatus()` — kritis < 7 hari · warning < 21 hari · sehat ≤ 90 · slow > 90
- `calculateProfit()` — gross / operating / net + margin
- `calculateCashRunway()` — kas / monthly burn
- `getCashStatus()` — kritis < 1 bulan · warning < 3 · aman ≥ 3
- `getMarginStatus()` — < 40% / 40-55% / > 55% (benchmark sportswear)
- `checkScaleUpReadiness()` — 4-condition gate (sell-through > 70%, runway > 3 bulan, margin > 50%, tren ≥ 0)
- `updateAvgCost()` — weighted-average HPP

## Mock data → real data

Saat ini semua data dari `lib/mock-data.ts`. Untuk hubungkan ke Supabase:

1. **Setup Supabase**
   - Buat project di supabase.com
   - Copy URL & anon key ke `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL=...
     NEXT_PUBLIC_SUPABASE_ANON_KEY=...
     SUPABASE_SERVICE_ROLE_KEY=...   # server only
     ANTHROPIC_API_KEY=...           # untuk AI Brain
     ```

2. **Buat tabel** sesuai schema di `lib/types.ts`:
   - `products`, `product_variants`, `stock_movements`
   - `orders`, `order_items`, `customers`
   - `expenses`, `cash_accounts`, `cash_transactions`
   - `suppliers`, `athletes`, `schools`, `events`, `campaigns`
   - `okrs`, `key_results`, `kpis`, `roadmap_items`
   - `ai_insights`, `audit_log`

3. **Install client**
   ```bash
   npm install @supabase/supabase-js
   ```

4. **Replace mock imports** di setiap page dengan server-side fetches dari Supabase. Tipe di `lib/types.ts` sudah cocok untuk RLS-protected queries.

## AI Brain integration

Chat panel sekarang pakai mock response. Untuk hubungkan ke Claude:

```bash
npm install @anthropic-ai/sdk
```

Buat route handler `app/api/chat/route.ts`:
```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: Request) {
  const { messages } = await req.json();
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: "Kamu AI Brain ONEMISSION...",  // inject context
    messages,
  });
  return Response.json(response);
}
```

Lalu update `components/ai/chat-panel.tsx` untuk fetch ke `/api/chat`.

## Build & deploy

```bash
npm run build       # production build
npm run start       # serve production
```

Deploy ke Vercel: connect repo, otomatis deploy.

## Roadmap

- [x] Phase 1 MVP — semua module dengan mock data, design system lengkap
- [ ] Phase 2 — Supabase auth + database, AI Claude integration
- [ ] Phase 3 — Shopee/TikTok API sync, realtime order ingestion, multi-warehouse

---

Built as the central operating system of ONEMISSION.
