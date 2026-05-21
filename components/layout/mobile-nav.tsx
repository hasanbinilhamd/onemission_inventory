"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  Wallet,
  Sparkles,
  Target,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/inventory", label: "Stok", icon: Package },
  { href: "/finance", label: "Uang", icon: Wallet },
  { href: "/ai", label: "AI", icon: Sparkles },
  { href: "/planning", label: "Plan", icon: Target },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-bg-primary/80 backdrop-blur-xl border-t border-border-base/40 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5">
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition-colors",
              active ? "text-accent-gold" : "text-text-tertiary"
            )}
          >
            <Icon
              className={cn("w-5 h-5 transition-colors", active && "text-accent-gold")}
              strokeWidth={active ? 2 : 1.5}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
