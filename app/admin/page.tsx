"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { stockStatus, formatCurrency } from "@/lib/utils";
import { LayoutDashboard, AlertTriangle, Package, UtensilsCrossed, BookOpen } from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const ingredients = useQuery(api.ingredients.list);
  const menus = useQuery(api.menu.listWithAvailability);
  const recipes = useQuery(api.recipes.listAll);
  const transactions = useQuery(api.ingredients.getAllTransactions);

  const lowStock = ingredients?.filter(
    (i) => stockStatus(i.currentStock, i.minimumStock) !== "ok"
  ) ?? [];

  const totalStockValue = ingredients?.reduce(
    (sum, i) => sum + i.currentStock * i.costPerUnit,
    0
  ) ?? 0;

  return (
    <div className="p-8 fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <LayoutDashboard size={18} style={{ color: "var(--text-data)" }} />
          <h1 className="font-syne text-2xl font-800 tracking-tight" style={{ color: "var(--text-primary)" }}>
            Dashboard Admin
          </h1>
        </div>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Overview sistem manajemen gudang
        </p>
      </div>

      {/* Alert */}
      {lowStock.length > 0 && (
        <div
          className="rounded-xl border p-4 mb-6 flex items-start gap-3 fade-in-1"
          style={{ background: "var(--stock-low-bg)", borderColor: "rgba(196,97,74,0.4)" }}
        >
          <AlertTriangle size={15} style={{ color: "var(--stock-low)", flexShrink: 0, marginTop: 1 }} />
          <div>
            <p className="text-xs font-syne font-700" style={{ color: "var(--stock-low)" }}>
              {lowStock.length} BAHAN PERLU PERHATIAN
            </p>
            <p className="text-xs mt-1" style={{ color: "rgba(196,97,74,0.8)" }}>
              {lowStock.map((i) => i.name).join(", ")}
            </p>
          </div>
          <Link
            href="/admin/stock-in"
            className="ml-auto text-xs px-3 py-1.5 rounded-lg flex-shrink-0"
            style={{
              background: "rgba(196,97,74,0.2)",
              color: "var(--stock-low)",
              border: "1px solid rgba(196,97,74,0.3)",
            }}
          >
            Stock In →
          </Link>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 fade-in-2">
        <StatCard
          label="Total Bahan"
          value={ingredients?.length ?? "—"}
          sub="jenis bahan"
          icon={<Package size={16} />}
          href="/admin/ingredients"
          accent="var(--accent-gold)"
        />
        <StatCard
          label="Total Menu"
          value={menus?.length ?? "—"}
          sub="item menu"
          icon={<UtensilsCrossed size={16} />}
          href="/admin/menu"
          accent="var(--text-data)"
        />
        <StatCard
          label="Total Resep"
          value={recipes?.length ?? "—"}
          sub="entri BOM"
          icon={<BookOpen size={16} />}
          href="/admin/recipes"
          accent="var(--stock-ok)"
        />
        <StatCard
          label="Nilai Stok"
          value={ingredients ? formatCurrency(totalStockValue) : "—"}
          sub="estimasi total"
          icon={<Package size={16} />}
          accent="var(--stock-mid)"
        />
      </div>

      {/* Two-column: low stock + recent transactions */}
      <div className="grid grid-cols-2 gap-6 fade-in-3">
        {/* Low/Mid stock warning */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <div
            className="px-5 py-3 border-b flex items-center justify-between"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="font-syne font-700 text-xs tracking-widest uppercase" style={{ color: "var(--text-primary)" }}>
              Stok Perlu Perhatian
            </span>
            <Link href="/admin/stock-in" className="text-[10px]" style={{ color: "var(--accent-gold)" }}>
              Stock In →
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {lowStock.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                Semua stok dalam kondisi aman
              </div>
            ) : (
              lowStock.map((item) => {
                const st = stockStatus(item.currentStock, item.minimumStock);
                return (
                  <div
                    key={item._id}
                    className="px-5 py-3 flex items-center justify-between"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div>
                      <p className="text-xs font-syne font-600" style={{ color: "var(--text-primary)" }}>
                        {item.name}
                      </p>
                      <p className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                        Min: {item.minimumStock} {item.unit}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className="text-sm font-syne font-700"
                        style={{ color: st === "low" ? "var(--stock-low)" : "var(--stock-mid)" }}
                      >
                        {item.currentStock} {item.unit}
                      </p>
                      <span
                        className="text-[10px] font-syne font-600 tracking-wider"
                        style={{ color: st === "low" ? "var(--stock-low)" : "var(--stock-mid)" }}
                      >
                        {st === "low" ? "KRITIS" : "SEDANG"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent transactions */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <div
            className="px-5 py-3 border-b"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="font-syne font-700 text-xs tracking-widest uppercase" style={{ color: "var(--text-primary)" }}>
              Transaksi Terbaru
            </span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {!transactions ? (
              <div className="px-5 py-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex gap-3 mb-3">
                    <div className="skeleton h-3 w-24" />
                    <div className="skeleton h-3 w-16" />
                  </div>
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                Belum ada transaksi
              </div>
            ) : (
              transactions.slice(0, 8).map((t) => (
                <div
                  key={t._id}
                  className="px-5 py-2.5 flex items-center justify-between"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div>
                    <p className="text-xs" style={{ color: "var(--text-primary)" }}>
                      {t.ingredientName}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                      {t.type === "in" ? "Stock In" : t.type === "out" ? "Stock Out" : t.type === "adjustment" ? "Adjustment" : "Opname"}
                    </p>
                  </div>
                  <span
                    className="num text-xs"
                    style={{ color: t.quantity > 0 ? "var(--stock-ok)" : "var(--stock-low)" }}
                  >
                    {t.quantity > 0 ? "+" : ""}{t.quantity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
  href,
  accent,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ReactNode;
  href?: string;
  accent: string;
}) {
  const inner = (
    <div
      className="rounded-xl border p-5 h-full transition-colors"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <span style={{ color: accent, opacity: 0.8 }}>{icon}</span>
        {href && (
          <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
            →
          </span>
        )}
      </div>
      <p className="font-syne text-xl font-800" style={{ color: "var(--text-primary)" }}>
        {value}
      </p>
      <p className="text-[10px] font-syne font-600 tracking-widest uppercase mt-1" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
      <p className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)", opacity: 0.6 }}>
        {sub}
      </p>
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}
