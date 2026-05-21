import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CSVImporter } from "@/components/forms/csv-importer";

export default function ImportPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
        Kembali
      </Link>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
          Bulk Import
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Import orders dari CSV
        </h1>
        <p className="text-sm text-text-secondary mt-2 leading-relaxed">
          Upload export CSV dari Shopee atau TikTok Shop. Format akan dideteksi
          otomatis. Duplicate (order number sama) akan di-skip.
        </p>
      </div>

      <CSVImporter />
    </div>
  );
}
