"use client";

import { useState, useTransition, useRef } from "react";
import { motion } from "framer-motion";
import Papa from "papaparse";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { importOrdersAction, type ParsedCSVRow } from "@/lib/actions/import";
import { formatIDR, formatNumber } from "@/lib/utils";

type Source = "shopee" | "tiktok" | "unknown";

type CSVValue = string | number | undefined | null;
type CSVRecord = Record<string, CSVValue>;

interface ParseResult {
  source: Source;
  rows: ParsedCSVRow[];
  raw: CSVRecord[];
  errors: string[];
}

export function CSVImporter() {
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [importResult, setImportResult] = useState<{
    ok?: boolean;
    error?: string;
    count?: number;
  } | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setImportResult(null);
    Papa.parse<CSVRecord>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const records = result.data;
        if (!records || records.length === 0) {
          setParseResult({
            source: "unknown",
            rows: [],
            raw: [],
            errors: ["File CSV kosong"],
          });
          return;
        }

        const sample = records[0];
        const keys = Object.keys(sample).map((k) => k.toLowerCase());
        const isShopee = keys.some((k) => k.includes("no. pesanan")) ||
          keys.some((k) => k.includes("order id") && keys.some((k2) => k2.includes("shopee")));
        const isTiktok = keys.some((k) => k.includes("order id")) ||
          keys.some((k) => k.includes("seller sku")) ||
          keys.some((k) => k.includes("buyer username"));

        const source: Source = isShopee ? "shopee" : isTiktok ? "tiktok" : "unknown";

        const errors: string[] = [];
        const rows: ParsedCSVRow[] = [];

        for (const r of records) {
          try {
            if (source === "shopee") {
              const orderNum = String(
                r["No. Pesanan"] ?? r["Order ID"] ?? r["no. pesanan"] ?? ""
              );
              const total = parseAmount(
                r["Total Pembayaran"] ?? r["Total Pesanan"] ?? r["Total"] ?? 0
              );
              const customer = String(
                r["Username Pembeli"] ?? r["Nama Penerima"] ?? r["Customer"] ?? "Customer"
              );
              const product = String(
                r["Nama Produk"] ?? r["Product"] ?? r["produk"] ?? ""
              );
              const dateStr = String(
                r["Waktu Pesanan Dibuat"] ?? r["Order Date"] ?? r["created_at"] ?? new Date().toISOString()
              );

              if (!orderNum) continue;

              rows.push({
                orderNumber: orderNum,
                channel: "shopee",
                customerName: customer,
                totalAmount: total,
                itemsCount: 1,
                productName: product,
                date: parseDate(dateStr),
              });
            } else if (source === "tiktok") {
              const orderNum = String(r["Order ID"] ?? r["order_id"] ?? "");
              const total = parseAmount(
                r["Order Amount"] ?? r["Total Amount"] ?? r["SKU Subtotal Before Discount"] ?? 0
              );
              const customer = String(
                r["Buyer Username"] ?? r["Buyer"] ?? "Customer"
              );
              const product = String(
                r["Product Name"] ?? r["SKU Name"] ?? ""
              );
              const dateStr = String(
                r["Created Time"] ?? r["Order Date"] ?? new Date().toISOString()
              );

              if (!orderNum) continue;

              rows.push({
                orderNumber: orderNum,
                channel: "tiktok",
                customerName: customer,
                totalAmount: total,
                itemsCount: 1,
                productName: product,
                date: parseDate(dateStr),
              });
            }
          } catch (err) {
            errors.push(err instanceof Error ? err.message : "Parse error");
          }
        }

        setParseResult({
          source,
          rows,
          raw: records.slice(0, 5),
          errors,
        });
      },
      error: (err) => {
        setParseResult({
          source: "unknown",
          rows: [],
          raw: [],
          errors: [err.message],
        });
      },
    });
  };

  const handleImport = () => {
    if (!parseResult || parseResult.rows.length === 0) return;
    setImportResult(null);
    start(async () => {
      const result = await importOrdersAction(parseResult.rows);
      setImportResult(result);
    });
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border-2 border-dashed border-border-base/60 bg-bg-elevated p-8 text-center cursor-pointer hover:border-border-strong transition-colors"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files[0];
          if (file) handleFile(file);
        }}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <div className="w-12 h-12 mx-auto rounded-xl bg-text-primary/[0.04] flex items-center justify-center mb-3">
          <Upload className="w-5 h-5 text-text-secondary" strokeWidth={1.75} />
        </div>
        <p className="text-sm font-medium tracking-tight">
          Klik atau drop CSV di sini
        </p>
        <p className="text-xs text-text-tertiary mt-1">
          Shopee atau TikTok Shop export · Max 5MB
        </p>
      </motion.div>

      {/* Parsed preview */}
      {parseResult && parseResult.rows.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-bg-elevated border border-border-base/60 overflow-hidden"
        >
          <div className="p-5 border-b border-border-base/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center">
                <FileText
                  className="w-4 h-4 text-success"
                  strokeWidth={1.75}
                />
              </div>
              <div>
                <p className="text-sm font-medium tracking-tight">
                  {parseResult.source === "shopee"
                    ? "Format Shopee terdeteksi"
                    : "Format TikTok terdeteksi"}
                </p>
                <p className="text-xs text-text-tertiary">
                  {formatNumber(parseResult.rows.length)} orders ditemukan ·
                  Total{" "}
                  {formatIDR(
                    parseResult.rows.reduce((s, r) => s + r.totalAmount, 0)
                  )}
                </p>
              </div>
            </div>
            <Button
              onClick={handleImport}
              disabled={pending || importResult?.ok}
              size="md"
            >
              {pending ? (
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              ) : (
                "Import"
              )}
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-bg-secondary/50">
                <tr className="text-left text-text-tertiary uppercase tracking-wider">
                  <th className="px-5 py-3 font-medium">Order #</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Produk</th>
                  <th className="px-5 py-3 font-medium text-right">Total</th>
                  <th className="px-5 py-3 font-medium">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-base/40">
                {parseResult.rows.slice(0, 8).map((r, i) => (
                  <tr key={i}>
                    <td className="px-5 py-2.5 font-mono text-[10px]">
                      {r.orderNumber}
                    </td>
                    <td className="px-5 py-2.5">{r.customerName}</td>
                    <td className="px-5 py-2.5 truncate max-w-xs">
                      {r.productName}
                    </td>
                    <td className="px-5 py-2.5 text-right tabular-nums">
                      {formatIDR(r.totalAmount)}
                    </td>
                    <td className="px-5 py-2.5 text-text-tertiary">
                      {r.date.split("T")[0]}
                    </td>
                  </tr>
                ))}
                {parseResult.rows.length > 8 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-2 text-center text-text-tertiary"
                    >
                      +{parseResult.rows.length - 8} orders lagi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Errors / unknown format */}
      {parseResult && parseResult.source === "unknown" && (
        <div className="rounded-xl bg-warning/10 border border-warning/20 p-4 flex items-start gap-3">
          <AlertCircle
            className="w-4 h-4 text-warning shrink-0 mt-0.5"
            strokeWidth={2}
          />
          <div className="flex-1">
            <p className="text-sm font-medium">Format tidak terdeteksi</p>
            <p className="text-xs text-text-secondary mt-1">
              Pastikan kamu export CSV langsung dari Shopee Seller Center atau
              TikTok Shop Seller Center. Header kolom yang dicari:{" "}
              <code className="text-[10px] bg-bg-secondary px-1 py-0.5 rounded">
                No. Pesanan
              </code>{" "}
              (Shopee) atau{" "}
              <code className="text-[10px] bg-bg-secondary px-1 py-0.5 rounded">
                Order ID
              </code>{" "}
              (TikTok).
            </p>
          </div>
        </div>
      )}

      {/* Success */}
      {importResult?.ok && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-success/10 border border-success/20 p-4 flex items-start gap-3"
        >
          <CheckCircle2
            className="w-4 h-4 text-success shrink-0 mt-0.5"
            strokeWidth={2}
          />
          <div>
            <p className="text-sm font-medium text-success">
              Import berhasil! {importResult.count} orders masuk.
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Data sudah muncul di Mission Control. Refresh dashboard untuk
              lihat update.
            </p>
          </div>
        </motion.div>
      )}

      {importResult?.error && (
        <div className="rounded-xl bg-danger/10 border border-danger/20 p-4 text-sm text-danger">
          {importResult.error}
        </div>
      )}
    </div>
  );
}

function parseAmount(v: CSVValue): number {
  if (typeof v === "number") return Math.round(v);
  if (typeof v === "string") {
    const cleaned = v.replace(/[^\d-]/g, "");
    return Math.round(Number(cleaned) || 0);
  }
  return 0;
}

function parseDate(v: string): string {
  // Try multiple formats
  const d = new Date(v);
  if (!isNaN(d.getTime())) return d.toISOString();
  return new Date().toISOString();
}
