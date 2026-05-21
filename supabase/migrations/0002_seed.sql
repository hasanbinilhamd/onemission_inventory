-- ONEMISSION OS — Seed data (optional but recommended for first run)
-- Run after 0001_init.sql so dashboard isn't empty.

-- Products
insert into products (sku, name, category, base_price, cost_price, image_color) values
  ('OM-LP-001','Long Pants Pro','Bottom',285000,95000,'#0a0a0a'),
  ('OM-2IN1-001','2-in-1 Training Pants','Bottom',325000,110000,'#1a1a1a'),
  ('OM-CL-001','Compression Legging','Bottom',245000,78000,'#2a2a2a'),
  ('OM-TT-001','Training Tee','Top',165000,52000,'#fafafa'),
  ('OM-SL-001','Sleeveless Performance','Top',145000,48000,'#404040'),
  ('OM-JK-001','Mission Jacket','Outerwear',425000,165000,'#0a0a0a'),
  ('OM-SO-001','Performance Socks','Accessories',65000,18000,'#fafafa'),
  ('OM-CAP-001','Mission Cap','Accessories',125000,38000,'#0a0a0a')
on conflict (sku) do nothing;

-- Variants — generate Hitam S/M/L/XL for each product
do $$
declare p record;
begin
  for p in select id, sku, cost_price from products loop
    insert into product_variants (product_id, size, color, color_hex, sku_variant, current_stock, avg_cost, units_sold_30d)
    values
      (p.id, 'S',  'Hitam', '#0a0a0a', p.sku || '-HIT-S',  40 + floor(random()*40)::int, p.cost_price, 8 + floor(random()*20)::int),
      (p.id, 'M',  'Hitam', '#0a0a0a', p.sku || '-HIT-M',  30 + floor(random()*40)::int, p.cost_price, 10 + floor(random()*25)::int),
      (p.id, 'L',  'Hitam', '#0a0a0a', p.sku || '-HIT-L',  20 + floor(random()*30)::int, p.cost_price, 12 + floor(random()*30)::int),
      (p.id, 'XL', 'Hitam', '#0a0a0a', p.sku || '-HIT-XL', 25 + floor(random()*30)::int, p.cost_price, 8 + floor(random()*20)::int)
    on conflict (sku_variant) do nothing;
  end loop;
end $$;

-- Cash accounts
insert into cash_accounts (name, type, balance) values
  ('BCA Bisnis','bank',87500000),
  ('Mandiri Operasional','bank',32000000),
  ('Cash on Hand','cash',4500000),
  ('Dana Bisnis','ewallet',8200000)
on conflict do nothing;

-- Suppliers
insert into suppliers (name, category, city, contact_person, status, notes) values
  ('PT Tekstil Nusantara','Kain Premium','Bandung','Pak Budi','active','Supplier utama compression fabric. Lead time 14 hari.'),
  ('CV Konveksi Mandiri','Produksi','Bandung','Bu Sari','active',null),
  ('Sablon Pro Workshop','Sablon & Print','Jakarta','Pak Hendra','active',null),
  ('Packaging Plus','Packaging','Tangerang','Ahmad','active',null);

-- Athletes
insert into athletes (name, sport, city, status, performance_score) values
  ('Rifki Saputra','Lari Marathon','Jakarta','active',94),
  ('Aliya Hakim','Hijab Runner','Bandung','active',88),
  ('Faisal Ramadhan','Pencak Silat','Yogyakarta','active',82),
  ('Nur Hidayah','Panahan','Surabaya','negotiating',76);

-- Schools
insert into schools (name, type, city, students_count, partnership_status) values
  ('Pesantren Al-Hikmah','pesantren','Bogor',1200,'active'),
  ('SMA Insan Cendekia','school','Tangerang',800,'active'),
  ('UIN Syarif Hidayatullah','university','Jakarta',25000,'exploring');

-- Events
insert into events (name, type, date, location, status) values
  ('Muslim Run Festival 2026','Marathon', current_date + 21, 'GBK, Jakarta','upcoming'),
  ('Pesantren Sport Cup','Tournament', current_date + 45, 'Bogor','upcoming'),
  ('Ramadhan Activation Bandung','Community', current_date - 7, 'Bandung','completed');

-- Expenses (last 30 days)
insert into expenses (category, amount, description, date) values
  ('production',25000000,'Produksi batch Long Pants Hitam', current_date - 5),
  ('marketing',4500000,'TikTok Ads campaign atlet', current_date - 7),
  ('ops',2800000,'Ongkir bulanan & packaging', current_date - 10),
  ('admin',1500000,'Subscription tools (Canva, Notion, dll)', current_date - 15),
  ('marketing',8000000,'Atlet endorsement Q2', current_date - 20),
  ('production',18500000,'Kain & material 2-in-1 pants', current_date - 25);

-- Sample orders (last 14 days)
do $$
declare
  customer_uuid uuid;
  order_uuid uuid;
  variant_uuid uuid;
  variant_price bigint;
  variant_cost bigint;
  variant_name text;
  i int;
  ch channel_type;
  channels channel_type[] := array['instagram','tiktok','shopee','whatsapp']::channel_type[];
  names text[] := array['Ahmad Zaki','Fatimah Az-Zahra','Yusuf Hakim','Aisyah Putri','Bilal Rasyid','Khadijah Salma'];
begin
  for i in 1..40 loop
    ch := channels[1 + floor(random()*4)::int];
    insert into customers (name, channel_origin, total_orders, lifetime_value, first_order_at, last_order_at)
    values (names[1 + floor(random()*6)::int], ch, 1, 0, now() - (random()*14 || ' days')::interval, now() - (random()*7 || ' days')::interval)
    returning id into customer_uuid;

    insert into orders (order_number, channel, customer_id, customer_name, total_amount, items_count, status, created_at)
    values ('OM' || lpad(i::text, 5, '0'), ch, customer_uuid, names[1 + floor(random()*6)::int], 0, 1, 'paid', now() - (random()*14 || ' days')::interval)
    returning id into order_uuid;

    -- Pick a random variant
    select pv.id, p.base_price, pv.avg_cost, p.name || ' ' || pv.color || ' ' || pv.size
      into variant_uuid, variant_price, variant_cost, variant_name
    from product_variants pv join products p on p.id = pv.product_id
    order by random() limit 1;

    insert into order_items (order_id, variant_id, quantity, unit_price, unit_cost_snapshot, product_name, variant_label)
    values (order_uuid, variant_uuid, 1, variant_price, variant_cost, variant_name, variant_name);

    update orders set total_amount = variant_price where id = order_uuid;
  end loop;
end $$;

-- Campaigns
insert into campaigns (name, channel, budget, spent, revenue, status, start_date, end_date) values
  ('Athlete Series — Rifki Saputra','instagram',8000000,6500000,47000000,'active', current_date - 14, current_date + 14),
  ('Compression Launch','tiktok',5000000,4800000,28500000,'active', current_date - 7, current_date + 21),
  ('School Partnership Drive','school',3000000,1200000,12000000,'active', current_date - 10, current_date + 30);

-- KPIs
insert into kpis (name, current_value, target_value, unit, trend, delta) values
  ('Monthly Revenue',187500000,250000000,'IDR','up',12.4),
  ('Repeat Purchase',28,25,'%','up',3.2),
  ('Gross Margin',58,55,'%','up',1.1),
  ('AOV',285000,300000,'IDR','flat',0.4);

-- OKRs + Key Results
do $$
declare okr_uuid uuid;
begin
  insert into okrs (objective, quarter, confidence)
  values ('Validasi product-market fit di komunitas Muslim sportswear','Q2 2026',75)
  returning id into okr_uuid;

  insert into key_results (okr_id, text, progress, target) values
    (okr_uuid, 'Capai 1.000 pelanggan unik', 64, '1000 customers'),
    (okr_uuid, 'Repeat purchase rate > 25%', 82, '25% repeat'),
    (okr_uuid, '5 partnership atlet aktif', 60, '5 athletes');

  insert into okrs (objective, quarter, confidence)
  values ('Bangun pondasi keuangan yang sehat','Q2 2026',88)
  returning id into okr_uuid;

  insert into key_results (okr_id, text, progress, target) values
    (okr_uuid, 'Gross margin di atas 55%', 88, '55% margin'),
    (okr_uuid, 'Cash runway minimal 4 bulan', 92, '4 months');
end $$;

-- Roadmap
insert into roadmap_items (name, status, launch_date, category) values
  ('Mission Jacket — Limited Edition','production', current_date + 21, 'Outerwear'),
  ('Hijab Sport Series','design', current_date + 60, 'Hijab'),
  ('Long Pants Pro v2','idea', null, 'Bottom'),
  ('Compression Legging','launched', current_date - 75, 'Bottom');

-- AI insights (sample)
insert into ai_insights (type, title, description, severity, related_module) values
  ('trend','Long Pants hitam size L naik 34% minggu ini','Penjualan SKU OM-LP-001 (Hitam, L) tumbuh konsisten 4 minggu terakhir. Pertimbangkan restock sebelum stok kritis.','success','inventory'),
  ('alert','Compression Legging Hitam M sudah habis','SKU paling laris bulan ini stoknya nol. Estimasi kehilangan revenue Rp 4-6jt jika tidak segera restock.','critical','inventory'),
  ('recommendation','Campaign atlet 2.4× lebih efektif dari diskon','Conversion rate dari content atlet 4.8% vs diskon 2.0%. Alokasi marketing Q3 sebaiknya lebih ke partnership atlet.','info','ai'),
  ('trend','Shopee tumbuh 28% bulan ini','Channel Shopee jadi top performer. Pertimbangkan flash sale terbatas untuk dorong momentum.','success','finance');
