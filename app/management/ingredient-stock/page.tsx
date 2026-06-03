"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatCurrency, formatNumber, stockStatus } from "@/lib/utils";
import { StockBadge, StockNumber } from "@/components/ui/StockBadge";
import { Layers, Lock, AlertTriangle } from "lucide-react";

export default function IngredientStockPage() {
  const ingredients = useQuery(api.ingredients.list);

  const categories = ingredients
    ? [...new Set(ingredients.map((i) => i.category))].sort()
    : [];

  const lowStockItems = ingredients?.filter(
    (i) => stockStatus(i.currentStock, i.minimumStock) === "low"
  );

  return (
    <div className="p-8 fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Layers size={18} style={{ color: "var(--accent-gold)" }} />
            <h1
              className="font-syne text-2xl font-800 tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Stok Bahan Makanan
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Stok bahan real-time — berkurang otomatis setiap pesanan
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] tracking-widest uppercase"
            style={{ background: "var(--stock-ok-bg)", color: "var(--stock-ok)" }}
          >
            <span className="live-dot w-1.5 h-1.5 rounded-full" style={{ background: "var(--stock-ok)" }} />
            Real-time
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] tracking-widest uppercase"
            style={{ background: "var(--bg-card)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
          >
            <Lock size={10} />
            Read Only
          </div>
        </div>
      </div>

      {/* Critical stock alert */}
      {lowStockItems && lowStockItems.length > 0 && (
        <div
          className="rounded-xl border p-4 mb-6 flex items-start gap-3 fade-in-1"
          style={{
            background: "var(--stock-low-bg)",
            borderColor: "rgba(196, 97, 74, 0.4)",
          }}
        >
          <AlertTriangle size={15} style={{ color: "var(--stock-low)", flexShrink: 0, marginTop: 1 }} />
          <div>
            <p className="text-xs font-syne font-700" style={{ color: "var(--stock-low)" }}>
              STOK KRITIS — {lowStockItems.length} bahan perlu restock segera
            </p>
            <p className="text-xs mt-1" style={{ color: "rgba(196, 97, 74, 0.8)" }}>
              {lowStockItems.map((i) => i.name).join(", ")}
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      {ingredients && (
        <div className="grid grid-cols-4 gap-4 mb-8 fade-in-2">
          <StatCard label="Total Bahan" value={ingredients.length} unit="jenis" />
          <StatCard
            label="Stok Aman"
            value={ingredients.filter((i) => stockStatus(i.currentStock, i.minimumStock) === "ok").length}
            unit="bahan"
            color="var(--stock-ok)"
          />
          <StatCard
            label="Stok Sedang"
            value={ingredients.filter((i) => stockStatus(i.currentStock, i.minimumStock) === "mid").length}
            unit="bahan"
            color="var(--stock-mid)"
          />
          <StatCard
            label="Stok Kritis"
            value={ingredients.filter((i) => stockStatus(i.currentStock, i.minimumStock) === "low").length}
            unit="bahan"
            color="var(--stock-low)"
          />
        </div>
      )}

      {/* Tables by category */}
      {ingredients === undefined ? (
        <SkeletonTable />
      ) : (
        <div className="flex flex-col gap-6">
          {categories.map((cat, ci) => {
            const items = ingredients.filter((i) => i.category === cat);
            return (
              <div
                key={cat}
                className="rounded-xl border overflow-hidden fade-in"
                style={{
                  background: "var(--bg-card)",
                  borderColor: "var(--border)",
                  animationDelay: `${ci * 0.07}s`,
                }}
              >
                <div
                  className="px-5 py-3 border-b flex items-center gap-2"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span className="font-syne font-700 text-xs tracking-widest uppercase" style={{ color: "var(--accent-gold)" }}>
                    {cat}
                  </span>
                  <span
                    className="ml-auto text-[10px] px-2 py-0.5 rounded-full"
                    style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
                  >
                    {items.length} item
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nama Bahan</th>
                        <th>Stok Saat Ini</th>
                        <th>Stok Minimum</th>
                        <th>Satuan</th>
                        <th>Harga / Satuan</th>
                        <th>Status</th>
                        <th>Estimasi Nilai</th>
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
                          <td>
                            <StockNumber
                              value={item.currentStock}
                              unit={item.unit}
                              minimum={item.minimumStock}
                            />
                          </td>
                          <td>
                            <span className="num" style={{ color: "var(--text-secondary)" }}>
                              {formatNumber(item.minimumStock)} {item.unit}
                            </span>
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {item.unit}
                          </td>
                          <td>
                            <span className="num">{formatCurrency(item.costPerUnit)}</span>
                          </td>
                          <td>
                            <StockBadge
                              current={item.currentStock}
                              minimum={item.minimumStock}
                              unit={item.unit}
                            />
                          </td>
                          <td>
                            <span className="num">
                              {formatCurrency(item.currentStock * item.costPerUnit)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          {ingredients.length === 0 && (
            <div
              className="rounded-xl border p-12 text-center"
              style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
            >
              <p style={{ color: "var(--text-secondary)" }} className="text-sm">
                Belum ada data bahan makanan.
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
      className="rounded-xl border p-4"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <p className="text-[10px] font-syne font-600 tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
      <p className="font-syne text-2xl font-800" style={{ color: color ?? "var(--text-primary)" }}>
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
      {[...Array(6)].map((_, i) => (
        <div key={i} className="px-5 py-4 border-b flex gap-4" style={{ borderColor: "var(--border)" }}>
          <div className="skeleton h-4 w-28" />
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-12" />
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
