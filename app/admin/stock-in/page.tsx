"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { formatNumber, formatCurrency, formatDate, stockStatus } from "@/lib/utils";
import { StockBadge } from "@/components/ui/StockBadge";
import { Modal } from "@/components/ui/Modal";
import { ArrowDownToLine, Plus, SlidersHorizontal, Loader2, ArrowUp, ArrowDown } from "lucide-react";
import { getStoredUser } from "@/lib/auth";

export default function StockInPage() {
  const ingredients = useQuery(api.ingredients.list);
  const transactions = useQuery(api.ingredients.getAllTransactions);
  const stockInMutation = useMutation(api.ingredients.stockIn);
  const adjustMutation = useMutation(api.ingredients.stockAdjustment);

  const [modal, setModal] = useState<"in" | "adjust" | null>(null);
  const [selectedId, setSelectedId] = useState<Id<"ingredients"> | null>(null);
  const [quantity, setQuantity] = useState("");
  const [newStock, setNewStock] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "mid">("all");

  const user = getStoredUser();

  function openStockIn(id: Id<"ingredients">) {
    setSelectedId(id);
    setQuantity("");
    setReason("");
    setError("");
    setModal("in");
  }

  function openAdjust(id: Id<"ingredients">, currentStock: number) {
    setSelectedId(id);
    setNewStock(currentStock.toString());
    setReason("");
    setError("");
    setModal("adjust");
  }

  function closeModal() {
    setModal(null);
    setSelectedId(null);
    setError("");
  }

  async function handleStockIn() {
    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) return setError("Jumlah harus lebih dari 0");
    setSaving(true);
    setError("");
    try {
      await stockInMutation({
        id: selectedId!,
        quantity: qty,
        reason: reason || undefined,
        createdBy: user?.name,
      });
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  async function handleAdjust() {
    const ns = parseFloat(newStock);
    if (isNaN(ns) || ns < 0) return setError("Nilai stok tidak valid");
    setSaving(true);
    setError("");
    try {
      await adjustMutation({
        id: selectedId!,
        newStock: ns,
        reason: reason || undefined,
        createdBy: user?.name,
      });
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  const selectedIngredient = ingredients?.find((i) => i._id === selectedId);

  const filteredIngredients = ingredients?.filter((i) => {
    if (filter === "low") return stockStatus(i.currentStock, i.minimumStock) === "low";
    if (filter === "mid") return stockStatus(i.currentStock, i.minimumStock) !== "ok";
    return true;
  });

  const lowCount = ingredients?.filter((i) => stockStatus(i.currentStock, i.minimumStock) === "low").length ?? 0;

  return (
    <div className="p-8 fade-in">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <ArrowDownToLine size={18} style={{ color: "var(--text-data)" }} />
            <h1 className="font-syne text-2xl font-800 tracking-tight" style={{ color: "var(--text-primary)" }}>
              Stock In
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Penambahan stok bahan makanan dan stock opname
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-2">
          {(["all", "low", "mid"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="text-[10px] font-syne font-600 tracking-widest uppercase px-3 py-1.5 rounded-full transition-all"
              style={
                filter === f
                  ? { background: "var(--bg-input)", color: "var(--text-primary)", border: "1px solid var(--border-accent)" }
                  : { background: "transparent", color: "var(--text-secondary)", border: "1px solid var(--border)" }
              }
            >
              {f === "all" ? "Semua" : f === "low" ? `Kritis (${lowCount})` : "Perlu Restock"}
            </button>
          ))}
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-3 gap-6">
        {/* Ingredient list */}
        <div className="col-span-2">
          {filteredIngredients === undefined ? (
            <SkeletonTable />
          ) : (
            <div className="rounded-xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Bahan</th>
                    <th>Stok Saat Ini</th>
                    <th>Minimum</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIngredients.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div>
                          <p className="font-syne font-600 text-xs" style={{ color: "var(--text-primary)" }}>
                            {item.name}
                          </p>
                          <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                            {item.category}
                          </p>
                        </div>
                      </td>
                      <td>
                        <span
                          className="num"
                          style={{
                            color:
                              stockStatus(item.currentStock, item.minimumStock) === "low"
                                ? "var(--stock-low)"
                                : stockStatus(item.currentStock, item.minimumStock) === "mid"
                                  ? "var(--stock-mid)"
                                  : "var(--text-data)",
                          }}
                        >
                          {formatNumber(item.currentStock)} {item.unit}
                        </span>
                      </td>
                      <td>
                        <span className="num" style={{ color: "var(--text-secondary)" }}>
                          {formatNumber(item.minimumStock)} {item.unit}
                        </span>
                      </td>
                      <td>
                        <StockBadge
                          current={item.currentStock}
                          minimum={item.minimumStock}
                          unit={item.unit}
                        />
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openStockIn(item._id)}
                            className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg font-syne font-600"
                            style={{
                              background: "var(--stock-ok-bg)",
                              color: "var(--stock-ok)",
                              border: "1px solid rgba(74,138,90,0.3)",
                            }}
                          >
                            <ArrowUp size={11} />
                            Stock In
                          </button>
                          <button
                            onClick={() => openAdjust(item._id, item.currentStock)}
                            className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg font-syne font-600"
                            style={{
                              background: "var(--bg-input)",
                              color: "var(--text-secondary)",
                              border: "1px solid var(--border)",
                            }}
                          >
                            <SlidersHorizontal size={11} />
                            Adjust
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredIngredients.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-xs" style={{ color: "var(--text-secondary)" }}>
                        Tidak ada data sesuai filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent transactions */}
        <div
          className="rounded-xl border overflow-hidden h-fit"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
            <p className="font-syne font-700 text-xs tracking-widest uppercase" style={{ color: "var(--text-primary)" }}>
              Riwayat Transaksi
            </p>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: "400px" }}>
            {!transactions ? (
              <div className="p-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="skeleton h-3 w-full mb-3" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-4 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                Belum ada transaksi
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {transactions.map((t) => (
                  <div key={t._id} className="px-4 py-2.5" style={{ borderColor: "var(--border)" }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-syne font-600 truncate" style={{ color: "var(--text-primary)" }}>
                          {t.ingredientName}
                        </p>
                        <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                          {t.type === "in" ? "Stock In" : t.type === "adjustment" ? "Adjustment" : t.type === "opname" ? "Opname" : "Stock Out"}
                          {t.createdBy && ` · ${t.createdBy}`}
                        </p>
                        {t.reason && (
                          <p className="text-[10px] italic truncate" style={{ color: "var(--text-secondary)", opacity: 0.7 }}>
                            {t.reason}
                          </p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p
                          className="num text-xs flex items-center gap-0.5"
                          style={{ color: t.quantity >= 0 ? "var(--stock-ok)" : "var(--stock-low)" }}
                        >
                          {t.quantity >= 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
                          {Math.abs(t.quantity)}
                        </p>
                        <p className="num text-[10px]" style={{ color: "var(--text-secondary)" }}>
                          → {formatNumber(t.newStock)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stock In Modal */}
      <Modal open={modal === "in"} onClose={closeModal} title={`Stock In — ${selectedIngredient?.name ?? ""}`}>
        <div className="flex flex-col gap-4">
          {selectedIngredient && (
            <div className="rounded-lg p-3" style={{ background: "var(--bg-input)" }}>
              <div className="flex justify-between text-xs">
                <span style={{ color: "var(--text-secondary)" }}>Stok saat ini</span>
                <span className="num" style={{ color: "var(--text-data)" }}>
                  {formatNumber(selectedIngredient.currentStock)} {selectedIngredient.unit}
                </span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span style={{ color: "var(--text-secondary)" }}>Harga/satuan</span>
                <span className="num" style={{ color: "var(--text-secondary)" }}>
                  {formatCurrency(selectedIngredient.costPerUnit)}
                </span>
              </div>
            </div>
          )}
          <div className="field">
            <label>Jumlah yang Ditambahkan ({selectedIngredient?.unit})</label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              min="0"
              step="0.1"
            />
          </div>
          {quantity && selectedIngredient && !isNaN(parseFloat(quantity)) && (
            <div className="text-xs px-3 py-2 rounded-lg" style={{ background: "var(--stock-ok-bg)" }}>
              <span style={{ color: "var(--text-secondary)" }}>Stok setelah: </span>
              <span className="num" style={{ color: "var(--stock-ok)" }}>
                {formatNumber(selectedIngredient.currentStock + parseFloat(quantity))} {selectedIngredient.unit}
              </span>
              <span style={{ color: "var(--text-secondary)" }}> · Nilai: </span>
              <span className="num" style={{ color: "var(--stock-ok)" }}>
                {formatCurrency(parseFloat(quantity) * selectedIngredient.costPerUnit)}
              </span>
            </div>
          )}
          <div className="field">
            <label>Keterangan (opsional)</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Pembelian dari supplier, dll."
            />
          </div>
          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={closeModal} className="btn-ghost">Batal</button>
            <button onClick={handleStockIn} className="btn-primary" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : "Tambah Stok"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Adjust Modal */}
      <Modal open={modal === "adjust"} onClose={closeModal} title={`Penyesuaian Stok — ${selectedIngredient?.name ?? ""}`}>
        <div className="flex flex-col gap-4">
          {selectedIngredient && (
            <div className="rounded-lg p-3" style={{ background: "var(--bg-input)" }}>
              <div className="flex justify-between text-xs">
                <span style={{ color: "var(--text-secondary)" }}>Stok saat ini</span>
                <span className="num" style={{ color: "var(--text-data)" }}>
                  {formatNumber(selectedIngredient.currentStock)} {selectedIngredient.unit}
                </span>
              </div>
            </div>
          )}
          <div className="field">
            <label>Stok Baru ({selectedIngredient?.unit})</label>
            <input
              type="number"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              placeholder="0"
              min="0"
              step="0.1"
            />
          </div>
          {newStock && selectedIngredient && !isNaN(parseFloat(newStock)) && (
            <div
              className="text-xs px-3 py-2 rounded-lg"
              style={{
                background:
                  parseFloat(newStock) > selectedIngredient.currentStock
                    ? "var(--stock-ok-bg)"
                    : "var(--stock-low-bg)",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>Selisih: </span>
              <span
                className="num"
                style={{
                  color:
                    parseFloat(newStock) >= selectedIngredient.currentStock
                      ? "var(--stock-ok)"
                      : "var(--stock-low)",
                }}
              >
                {parseFloat(newStock) >= selectedIngredient.currentStock ? "+" : ""}
                {formatNumber(parseFloat(newStock) - selectedIngredient.currentStock)} {selectedIngredient.unit}
              </span>
            </div>
          )}
          <div className="field">
            <label>Alasan Penyesuaian</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Stock opname, koreksi, dll."
            />
          </div>
          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={closeModal} className="btn-ghost">Batal</button>
            <button onClick={handleAdjust} className="btn-primary" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : "Simpan Penyesuaian"}
            </button>
          </div>
        </div>
      </Modal>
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
          <div className="skeleton h-4 w-16" />
          <div className="skeleton h-4 w-16" />
          <div className="skeleton h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
