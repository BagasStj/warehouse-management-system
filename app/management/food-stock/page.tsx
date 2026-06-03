"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatCurrency } from "@/lib/utils";
import { BarChart3, Lock } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  Makanan: "var(--accent-gold)",
  Lauk: "var(--text-data)",
  Minuman: "var(--stock-ok)",
};

export default function FoodStockPage() {
  const menus = useQuery(api.menu.listWithAvailability);

  const categories = menus
    ? [...new Set(menus.map((m) => m.category))].sort()
    : [];

  return (
    <div className="p-8 fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <BarChart3 size={18} style={{ color: "var(--accent-gold)" }} />
            <h1
              className="font-syne text-2xl font-800 tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Stok Makanan
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Data menu real-time — hanya untuk pemantauan
          </p>
        </div>

        {/* Live + read-only badge */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] tracking-widest uppercase"
            style={{
              background: "var(--stock-ok-bg)",
              color: "var(--stock-ok)",
            }}
          >
            <span className="live-dot w-1.5 h-1.5 rounded-full" style={{ background: "var(--stock-ok)" }} />
            Real-time
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] tracking-widest uppercase"
            style={{
              background: "var(--bg-card)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border)",
            }}
          >
            <Lock size={10} />
            Read Only
          </div>
        </div>
      </div>

      {/* Stats */}
      {menus && (
        <div className="grid grid-cols-3 gap-4 mb-8 fade-in-1">
          <StatCard
            label="Total Menu"
            value={menus.length}
            unit="item"
          />
          <StatCard
            label="Menu Aktif"
            value={menus.filter((m) => m.isActive).length}
            unit="item"
            color="var(--stock-ok)"
          />
          <StatCard
            label="Stok Habis"
            value={menus.filter((m) => !m.isAvailable).length}
            unit="item"
            color="var(--stock-low)"
          />
        </div>
      )}

      {/* Tables by category */}
      {menus === undefined ? (
        <SkeletonTable />
      ) : (
        <div className="flex flex-col gap-6">
          {categories.map((cat, ci) => {
            const items = menus.filter((m) => m.category === cat);
            return (
              <div
                key={cat}
                className="rounded-xl border overflow-hidden"
                style={{
                  background: "var(--bg-card)",
                  borderColor: "var(--border)",
                  animationDelay: `${ci * 0.07}s`,
                }}
              >
                {/* Category header */}
                <div
                  className="px-5 py-3 border-b flex items-center gap-2"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: CATEGORY_COLORS[cat] ?? "var(--accent-gold)" }}
                  />
                  <span
                    className="font-syne font-700 text-xs tracking-widest uppercase"
                    style={{ color: CATEGORY_COLORS[cat] ?? "var(--text-primary)" }}
                  >
                    {cat}
                  </span>
                  <span
                    className="ml-auto text-[10px] px-2 py-0.5 rounded-full"
                    style={{
                      background: "var(--bg-input)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {items.length} item
                  </span>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nama Menu</th>
                        <th>Deskripsi</th>
                        <th>Harga</th>
                        <th>Status</th>
                        <th>Ketersediaan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item._id}>
                          <td>
                            <span className="font-syne font-600 text-xs" style={{ color: "var(--text-primary)" }}>
                              {item.name}
                            </span>
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {item.description ?? "—"}
                          </td>
                          <td>
                            <span className="num">{formatCurrency(item.price)}</span>
                          </td>
                          <td>
                            <span
                              className="text-[10px] font-syne font-600 tracking-wider px-2 py-0.5 rounded"
                              style={
                                item.isActive
                                  ? {
                                      color: "var(--stock-ok)",
                                      background: "var(--stock-ok-bg)",
                                    }
                                  : {
                                      color: "var(--text-secondary)",
                                      background: "var(--bg-input)",
                                    }
                              }
                            >
                              {item.isActive ? "AKTIF" : "NONAKTIF"}
                            </span>
                          </td>
                          <td>
                            {item.isAvailable ? (
                              <span
                                className="text-[10px] font-syne font-600 tracking-wider px-2 py-0.5 rounded"
                                style={{
                                  color: "var(--stock-ok)",
                                  background: "var(--stock-ok-bg)",
                                }}
                              >
                                TERSEDIA
                              </span>
                            ) : (
                              <span
                                className="text-[10px] font-syne font-600 tracking-wider px-2 py-0.5 rounded"
                                style={{
                                  color: "var(--stock-low)",
                                  background: "var(--stock-low-bg)",
                                }}
                                title={
                                  item.stockIssues?.length
                                    ? `Bahan kurang: ${item.stockIssues.join(", ")}`
                                    : "Stok habis"
                                }
                              >
                                SOLD OUT
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          {menus.length === 0 && (
            <div
              className="rounded-xl border p-12 text-center"
              style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
            >
              <p style={{ color: "var(--text-secondary)" }} className="text-sm">
                Belum ada data menu. Klik &quot;Isi data demo&quot; di halaman login.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  color?: string;
}) {
  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <p className="text-[10px] font-syne font-600 tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
      <p className="font-syne text-3xl font-800" style={{ color: color ?? "var(--text-primary)" }}>
        {value}
      </p>
      <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
        {unit}
      </p>
    </div>
  );
}

function SkeletonTable() {
  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="px-5 py-4 border-b flex gap-4" style={{ borderColor: "var(--border)" }}>
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-4 w-48" />
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
