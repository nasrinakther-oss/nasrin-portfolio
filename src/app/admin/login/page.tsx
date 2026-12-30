"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    if (!supabase) {
      setError(
        "Supabase environment variables are not set yet. Use Preview Mode below or add your keys to .env.local."
      );
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] px-6 py-12">
      <div className="w-full max-w-[420px]">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-[13px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to portfolio</span>
        </Link>

        <div className="rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-card)] p-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-raised)]">
              <Lock
                className="h-4 w-4 text-[var(--accent-soft)]"
                strokeWidth={1.5}
              />
            </div>
            <div>
              <h1 className="text-[18px] font-medium text-[var(--text-primary)]">
                Studio Admin
              </h1>
              <p className="text-[13px] text-[var(--text-muted)]">
                Protected by Supabase Auth &amp; RLS
              </p>
            </div>
          </div>

          {!configured ? (
            <div className="mt-5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 text-[13px] text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-primary)]">
                Admin authentication not configured yet
              </p>
              <p className="mt-1 leading-relaxed">
                Connect Supabase environment variables to enable Studio Admin sign-in.
              </p>
              {process.env.NODE_ENV !== "production" ? (
                <Button asChild variant="light" size="sm" className="mt-3 w-full">
                  <Link href="/admin?preview=1">
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                    <span>Open Admin Preview</span>
                  </Link>
                </Button>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
              >
                Admin email
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nasrin.akther.2426@gmail.com"
                disabled={!configured}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[13px] text-[var(--text-secondary)]"
              >
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                disabled={!configured}
              />
            </div>

            {error ? (
              <p className="text-[13px] text-[#F87171]" role="alert">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={loading || !configured}
            >
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
              <span>{loading ? "Signing in..." : "Sign in to Admin"}</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
