"use client";

import { useState, useEffect } from "react";

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return <div className="skeleton h-4 w-40 rounded" />;
  }

  const day = DAYS_ID[now.getDay()];
  const date = now.getDate();
  const month = MONTHS_ID[now.getMonth()];
  const year = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <div className="status-dot-live" />
        <span className="text-xs text-success font-medium">Live</span>
      </div>
      <div className="text-xs text-text-tertiary">
        {day}, {date} {month} {year}
      </div>
      <div className="text-xs font-mono font-medium text-text-secondary tabular-nums">
        {hh}:{mm}
        <span className="text-text-tertiary">:{ss}</span>
      </div>
    </div>
  );
}
