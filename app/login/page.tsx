"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase belum di-setup. Set NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local."
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
        });
        if (err) throw err;
        setInfo(
          "Cek email kamu untuk konfirmasi. Setelah itu kembali ke halaman ini & sign in."
        );
        return;
      }

      const { error: err } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (err) throw err;
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center">
              <span className="text-accent-foreground text-xs font-bold tracking-tighter">
                OM
              </span>
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold tracking-tight">ONEMISSION</p>
              <p className="text-[10px] text-text-tertiary tracking-wider uppercase">
                Operating System
              </p>
            </div>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight mb-2">
            {mode === "signin" ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-sm text-text-secondary">
            {mode === "signin"
              ? "Masuk ke brand command center."
              : "Bikin akun baru untuk akses OS."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-bg-secondary border border-border-base/40 text-sm focus:outline-none focus:border-border-strong focus:bg-bg-elevated transition-colors"
              placeholder="kamu@onemission.id"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-bg-secondary border border-border-base/40 text-sm focus:outline-none focus:border-border-strong focus:bg-bg-elevated transition-colors"
              placeholder="Min 6 karakter"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-danger/10 border border-danger/20 px-3 py-2 text-xs text-danger">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-lg bg-info/10 border border-info/20 px-3 py-2 text-xs text-info">
              {info}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-11 text-sm"
          >
            {loading ? (
              <Sparkles
                className="w-4 h-4 animate-pulse"
                strokeWidth={2}
              />
            ) : (
              <>
                {mode === "signin" ? "Sign in" : "Sign up"}
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </>
            )}
          </Button>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
              setInfo(null);
            }}
            className="w-full text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            {mode === "signin"
              ? "Belum punya akun? Sign up"
              : "Sudah punya akun? Sign in"}
          </button>
        </form>

        {!isSupabaseConfigured() && (
          <p className="text-center text-[10px] text-text-tertiary mt-6 max-w-xs mx-auto">
            ⚠️ Supabase belum di-setup. App akan jalan dalam demo mode dengan
            mock data — login tidak akan berfungsi sampai env vars di-set.
          </p>
        )}
      </motion.div>
    </div>
  );
}
