"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { EditableLogo } from "./editable-logo";
import {
  LayoutDashboard,
  Package,
  Wallet,
  Sparkles,
  Database,
  Target,
  Plus,
  LogOut,
  Calculator,
  PieChart,
  FileDown,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Mission Control", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/finance", label: "Finance", icon: Wallet },
  { href: "/ai", label: "AI Brain", icon: Sparkles },
  { href: "/database", label: "Database", icon: Database },
  { href: "/planning", label: "Planning", icon: Target },
];

const TOOLS = [
  { href: "/tools/hpp-builder", label: "HPP Builder", icon: Calculator },
  { href: "/tools/allocation", label: "Alokasi Profit", icon: PieChart },
  { href: "/import", label: "Import CSV", icon: FileDown },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 h-screen sticky top-0 border-r border-border-base/60 bg-bg-primary overflow-y-auto">
      {/* Brand — editable logo + name + tagline */}
      <div className="px-6 pt-7 pb-5">
        <EditableLogo />
      </div>

      <nav className="flex-1 px-3 space-y-0.5 pb-2">
        {/* Main nav */}
        {NAV.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm tracking-tight transition-all",
                active
                  ? "bg-accent-gold-dim text-accent-gold font-medium border border-accent-gold/20"
                  : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
              )}
            >
              <Icon
                className={cn("w-4 h-4 shrink-0", active && "text-accent-gold")}
                strokeWidth={active ? 2 : 1.75}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Tools section */}
        <div className="pt-4 mt-3 border-t border-border-base/60">
          <p className="px-3 text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Tools
          </p>
          {TOOLS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all",
                  active
                    ? "bg-accent-gold-dim text-accent-gold font-medium border border-accent-gold/20"
                    : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Quick add */}
        <div className="pt-3 mt-2 border-t border-border-base/60">
          <p className="px-3 text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Quick Add
          </p>
          {[
            { href: "/orders/new", label: "Order baru" },
            { href: "/inventory/stock-in", label: "Stock in" },
            { href: "/finance/expense-new", label: "Expense" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-all"
            >
              <Plus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-3 pb-5 pt-2 border-t border-border-base/60 mx-3">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
        <div className="mt-3 px-3 py-2.5 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-gold/60 to-accent-gold/20 border border-accent-gold/30 flex items-center justify-center">
            <span className="text-[9px] font-bold text-accent-gold">H</span>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-medium">Hassan</span>
            <span className="text-[10px] text-text-tertiary">Founder · ONEMISSION</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
