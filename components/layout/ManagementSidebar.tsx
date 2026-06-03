"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Package, BarChart3, Layers, LogOut } from "lucide-react";
import { clearUser } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";

const navItems = [
  { href: "/management/food-stock", label: "Stok Makanan", icon: BarChart3 },
  { href: "/management/ingredient-stock", label: "Stok Bahan", icon: Layers },
];

export function ManagementSidebar({ user }: { user: AuthUser }) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearUser();
    router.push("/");
  }

  return (
    <aside
      className="fixed left-0 top-0 h-full w-56 flex flex-col z-30"
      style={{
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
      }}
    >
      {/* Gold left edge accent */}
      <div
        className="absolute left-0 top-0 w-[2px] h-full"
        style={{
          background:
            "linear-gradient(to bottom, transparent, var(--accent-gold) 30%, var(--accent-gold) 70%, transparent)",
        }}
      />

      {/* Logo */}
      <div className="px-5 pt-6 pb-5 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-accent)",
            }}
          >
            <Package size={15} style={{ color: "var(--accent-gold)" }} />
          </div>
          <div>
            <p
              className="font-syne font-700 text-sm leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              WMS
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: "var(--accent-gold)" }}>
              MANAGEMENT
            </p>
          </div>
        </div>
      </div>

      {/* Live indicator */}
      <div className="px-5 py-3 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2">
          <span
            className="live-dot w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: "var(--stock-ok)" }}
          />
          <span
            className="text-[10px] tracking-widest uppercase"
            style={{ color: "var(--stock-ok)" }}
          >
            Live Real-time
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all"
              style={{
                background: active ? "rgba(212, 137, 26, 0.12)" : "transparent",
                color: active ? "var(--accent-gold)" : "var(--text-secondary)",
                borderLeft: active
                  ? "2px solid var(--accent-gold)"
                  : "2px solid transparent",
              }}
            >
              <Icon size={15} />
              <span className="text-xs font-syne font-600">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      <div className="px-5 py-4 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="mb-3">
          <p
            className="text-xs font-syne font-600 truncate"
            style={{ color: "var(--text-primary)" }}
          >
            {user.name}
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
            @{user.username}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-xs w-full hover:opacity-100 transition-opacity"
          style={{ color: "var(--text-secondary)", opacity: 0.6 }}
        >
          <LogOut size={13} />
          Keluar
        </button>
      </div>
    </aside>
  );
}
