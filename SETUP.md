# Setup ONEMISSION OS — Production-ready dalam 1 jam

Ikuti urutan ini. Total ~30-60 menit.

---

## 1. Setup Supabase (15 menit)

### 1a. Bikin project
1. Buka https://supabase.com → Sign in (pakai GitHub/Google paling cepat)
2. Klik **New project**
3. Isi:
   - Name: `onemission-os`
   - Password: bikin kuat & simpan (untuk akses DB nanti)
   - Region: **Singapore** (paling deket Indonesia)
4. Tunggu ~2 menit sampai project siap

### 1b. Jalankan migration
1. Di sidebar Supabase, klik **SQL Editor**
2. Klik **New query**
3. Buka file `supabase/migrations/0001_init.sql` di project, copy semua isinya
4. Paste ke SQL editor → klik **Run** (bawah kanan)
5. Cek: harusnya muncul **Success. No rows returned**

### 1c. Seed data awal (opsional tapi recommended)
1. Buka file `supabase/migrations/0002_seed.sql`, copy semua
2. Paste di SQL Editor (new query) → Run
3. Cek di sidebar **Table Editor** → harusnya ada products, variants, orders, dll

### 1d. Copy env vars
1. Di Supabase, sidebar → **Project Settings** → **API**
2. Copy:
   - **Project URL** → ke `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Setup Anthropic API (5 menit)

1. Buka https://console.anthropic.com → Sign up
2. Top up minimal $5 (cukup untuk ribuan query)
3. **Settings** → **API Keys** → **Create Key**
4. Copy key → simpan ke `ANTHROPIC_API_KEY` di `.env.local`

> Tip: Pakai `claude-sonnet-4-6` (default di code). Cost ~$3 per 1M input tokens dengan caching aktif. Untuk pemakaian harian founder ~Rp 30-100rb/bulan.

---

## 3. Setup `.env.local` (1 menit)

```bash
cd /Users/hassan/onemission-os
cp .env.local.example .env.local
```

Lalu edit `.env.local`, paste 3 keys yang tadi:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
ANTHROPIC_API_KEY=sk-ant-xxx...
```

---

## 4. Bikin akun pertama (1 menit)

```bash
npm run dev
```

1. Buka http://localhost:3000
2. Auto redirect ke `/login`
3. Klik **"Belum punya akun? Sign up"**
4. Pakai email + password (min 6 karakter)
5. Cek email untuk konfirmasi link
6. Klik link → balik ke login → sign in
7. Mendarat di Mission Control 🚀

---

## 5. Pakai harian (workflow)

### Catat order yang masuk via WA/IG
- Sidebar → **Quick Add → Order baru**
- Atau tekan dari dashboard

### Stock in setelah produksi/beli supplier
- Sidebar → **Quick Add → Stock in**
- HPP otomatis dihitung pakai weighted average

### Catat pengeluaran
- Sidebar → **Quick Add → Expense**
- Auto masuk ke breakdown finance

### Import bulk dari Shopee/TikTok
- Sidebar → **Inventory** → tombol **Import CSV**
- Atau langsung ke `/import`
- Drop file CSV export dari seller center
- Format auto-detect, preview dulu, baru import

### Tanya AI tentang bisnis
- Sidebar → **AI Brain**
- Atau nanti tombol "Ask AI" di top bar
- AI baca data nyata dari Supabase → kasih jawaban berdasarkan kondisi sebenarnya

---

## 6. Deploy ke production (Vercel — 5 menit)

Kalau mau akses dari HP/dimana aja:

1. Push ke GitHub:
```bash
cd /Users/hassan/onemission-os
gh repo create onemission-os --private --source=. --remote=origin --push
```

2. Buka https://vercel.com → **Import Project** → pilih repo
3. **Environment Variables** → paste 3 env vars dari `.env.local`
4. **Deploy**
5. Tunggu ~1 menit. Dapet URL `xxx.vercel.app`

Untuk pakai domain sendiri:
- Beli domain (Niagahoster, Cloudflare, dll)
- Vercel project → **Settings** → **Domains** → add → ikuti instruksi DNS

---

## Trouble­shooting

### "Supabase belum di-setup" muncul terus
→ Pastikan file `.env.local` ada di root project (bukan di subfolder), dan **restart dev server** setelah edit env vars (`npm run dev` ulang).

### Login gak masuk-masuk
→ Cek email spam folder. Atau di Supabase: **Authentication → Users** → manually confirm user.

### Data gak muncul di dashboard
→ Sudah jalanin seed SQL? Atau coba catat 1-2 order manual via form.

### AI Brain bilang gak ada API key
→ Set `ANTHROPIC_API_KEY` di `.env.local` + restart dev server.

### Mau reset semua data
→ Supabase → SQL Editor → run:
```sql
truncate orders, order_items, expenses, stock_movements, customers cascade;
```
(Hati-hati! Tidak bisa di-undo.)

---

## Next milestones

Setelah Phase 2 ini jalan:

- **Phase 3**: Shopee API + TikTok API → otomatis order masuk, gak perlu CSV manual
- **Phase 4**: Push notification, daily summary email, foto produk
- **Phase 5**: Multi-warehouse, advanced forecasting, customer segmentation

Tapi dulu: **pakai harian Phase 2 ini selama 2 minggu**, baru tau bagian mana yang paling perlu di-improve.
