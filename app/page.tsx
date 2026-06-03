"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { storeUser, getStoredUser } from "@/lib/auth";
import { Package, Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useMutation(api.users.login);
  const seedMutation = useMutation(api.users.seed);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      router.replace(user.role === "management" ? "/management" : "/admin");
    }
  }, [router]);

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedMutation({});
    } catch {
      // Already seeded
    } finally {
      setSeeding(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await loginMutation({ username, password });
      storeUser({ id: user.id, username: user.username, name: user.name, role: user.role });
      router.push(user.role === "management" ? "/management" : "/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0D0906]">
      {/* Atmospheric background */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 100%, #3A2008 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse 40% 40% at 20% 20%, #2A1A08 0%, transparent 60%)",
        }}
      />

      {/* Grid lines */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Login card */}
      <div className="relative w-full max-w-sm mx-4 fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-accent)",
            }}
          >
            <Package size={24} style={{ color: "var(--accent-gold)" }} />
          </div>
          <h1
            className="font-syne text-3xl font-extrabold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            WMS
          </h1>
          <p
            className="text-xs mt-1 tracking-widest uppercase"
            style={{ color: "var(--text-secondary)" }}
          >
            Warehouse Management System
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl border p-8"
          style={{
            background: "var(--bg-card)",
            borderColor: "var(--border-accent)",
          }}
        >
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="field">
              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                required
                autoComplete="username"
              />
            </div>

            <div className="field">
              <label>Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  autoComplete="current-password"
                  className="w-full pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 transition-opacity"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                className="text-xs px-3 py-2 rounded-lg"
                style={{
                  color: "var(--stock-low)",
                  background: "var(--stock-low-bg)",
                }}
              >
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary mt-1" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={14} className="animate-spin" />
                  Masuk...
                </span>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          {/* Role hints */}
          <div
            className="mt-6 pt-6 border-t flex gap-3"
            style={{ borderColor: "var(--border)" }}
          >
            <div
              className="flex-1 rounded-lg p-3 text-center"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border)",
              }}
            >
              <p
                className="text-xs font-syne font-600"
                style={{ color: "var(--accent-gold)" }}
              >
                MANAGEMENT
              </p>
              <p
                className="text-[10px] mt-1 opacity-60 font-mono"
                style={{ color: "var(--text-secondary)" }}
              >
                management / management123
              </p>
            </div>
            <div
              className="flex-1 rounded-lg p-3 text-center"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border)",
              }}
            >
              <p
                className="text-xs font-syne font-600"
                style={{ color: "var(--text-data)" }}
              >
                ADMIN
              </p>
              <p
                className="text-[10px] mt-1 opacity-60 font-mono"
                style={{ color: "var(--text-secondary)" }}
              >
                admin / admin123
              </p>
            </div>
          </div>
        </div>

        {/* Seed button */}
        <div className="text-center mt-5">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="text-xs opacity-40 hover:opacity-70 transition-opacity"
            style={{ color: "var(--text-secondary)" }}
          >
            {seeding ? "Memuat data..." : "Isi data demo →"}
          </button>
        </div>
      </div>
    </div>
  );
}
