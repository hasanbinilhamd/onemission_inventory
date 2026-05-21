"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { Search, Sparkles, Sun, Moon, Bell, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Topbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 bg-bg-primary/80 backdrop-blur-xl border-b border-border-base/40 px-4 sm:px-6 py-3 flex items-center gap-3">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary"
            strokeWidth={1.75}
          />
          <input
            type="text"
            placeholder="Cari produk, customer, order..."
            className="w-full h-9 pl-9 pr-10 rounded-xl bg-bg-secondary border border-border-base/40 text-sm placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/40 focus:bg-bg-elevated transition-colors"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-tertiary font-mono">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Link href="/ai">
          <Button variant="secondary" size="sm" className="gap-2 text-accent-gold border-accent-gold/20 hover:bg-accent-gold-dim">
            <Sparkles className="w-3.5 h-3.5 text-accent-gold" strokeWidth={1.75} />
            <span className="hidden sm:inline text-accent-gold">Ask AI</span>
          </Button>
        </Link>

        <Link href="/tools/hpp-builder" className="hidden md:block">
          <Button variant="ghost" size="icon" aria-label="HPP Builder">
            <Calculator className="w-4 h-4" strokeWidth={1.75} />
          </Button>
        </Link>

        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="w-4 h-4" strokeWidth={1.75} />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={toggleTheme}
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <Moon className="w-4 h-4" strokeWidth={1.75} />
          )}
        </Button>
      </div>
    </header>
  );
}
