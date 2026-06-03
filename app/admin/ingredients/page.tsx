"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { type Id, type Doc } from "@/convex/_generated/dataModel";
import { formatCurrency, formatNumber, stockStatus } from "@/lib/utils";
import { StockBadge } from "@/components/ui/StockBadge";
import { Modal } from "@/components/ui/Modal";
import { Carrot, Plus, Pencil, Trash2, Loader2 } from "lucide-react";

const UNITS = ["kg", "gr", "pcs", "liter", "ml", "bungkus", "botol"];
const CATEGORIES = ["Karbohidrat", "Protein", "Bumbu", "Saus", "Minyak", "Minuman", "Sayuran", "Buah", "Lainnya"];

type IngredientForm = {
  name: string;
  unit: string;
  currentStock: string;
  minimumStock: string;
  costPerUnit: string;
  category: string;
};

const emptyForm: IngredientForm = {
  name: "",
  unit: "kg",
  currentStock: "",
  minimumStock: "",
  costPerUnit: "",
  category: "Bumbu",
};

export default function IngredientsPage() {
  const ingredients = useQuery(api.ingredients.list);
  const createMutation = useMutation(api.ingredients.create);
  const updateMutation = useMutation(api.ingredients.update);
  const removeMutation = useMutation(api.ingredients.remove);

  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [form, setForm] = useState<IngredientForm>(emptyForm);
  const [editId, setEditId] = useState<Id<"ingredients"> | null>(null);
  const [deleteId, setDeleteId] = useState<Id<"ingredients"> | null>(null);
  const [deleteName, setDeleteName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openCreate() {
    setForm(emptyForm);
    setError("");
    setModal("create");
  }

  function openEdit(item: Doc<"ingredients">) {
    setForm({
      name: item.name,
      unit: item.unit,
      currentStock: item.currentStock.toString(),
      minimumStock: item.minimumStock.toString(),
      costPerUnit: item.costPerUnit.toString(),
      category: item.category,
    });
    setEditId(item._id);
    setError("");
    setModal("edit");
  }

  function openDelete(id: Id<"ingredients">, name: string) {
    setDeleteId(id);
    setDeleteName(name);
    setModal("delete");
  }

  function closeModal() {
    setModal(null);
    setEditId(null);
    setDeleteId(null);
    setError("");
  }

  function setField(key: keyof IngredientForm, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSave() {
    if (!form.name.trim()) return setError("Nama bahan wajib diisi");
    const currentStock = parseFloat(form.currentStock);
    const minimumStock = parseFloat(form.minimumStock);
    const costPerUnit = parseFloat(form.costPerUnit);
    if (isNaN(currentStock) || isNaN(minimumStock) || isNaN(costPerUnit)) {
      return setError("Angka tidak valid");
    }

    setSaving(true);
    setError("");
    try {
      if (modal === "create") {
        await createMutation({
          name: form.name.trim(),
          unit: form.unit,
          currentStock,
          minimumStock,
          costPerUnit,
          category: form.category,
        });
      } else if (modal === "edit" && editId) {
        await updateMutation({
          id: editId,
          name: form.name.trim(),
          unit: form.unit,
          minimumStock,
          costPerUnit,
          category: form.category,
        });
      }
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setSaving(true);
    try {
      await removeMutation({ id: deleteId });
      closeModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  const categories = ingredients
    ? [...new Set(ingredients.map((i) => i.category))].sort()
    : [];

  return (
    <div className="p-8 fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Carrot size={18} style={{ color: "var(--text-data)" }} />
            <h1 className="font-syne text-2xl font-800 tracking-tight" style={{ color: "var(--text-primary)" }}>
              Bahan Makanan
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Kelola data bahan makanan dan stok minimum
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={14} />
          Tambah Bahan
        </button>
      </div>

      {/* Tables per category */}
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
                  animationDelay: `${ci * 0.06}s`,
                }}
              >
                <div className="px-5 py-3 border-b flex items-center gap-2" style={{ borderColor: "var(--border)" }}>
                  <span className="font-syne font-700 text-xs tracking-widest uppercase" style={{ color: "var(--text-data)" }}>
                    {cat}
                  </span>
                  <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full" style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}>
                    {items.length}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nama</th>
                        <th>Stok Saat Ini</th>
                        <th>Stok Min.</th>
                        <th>Satuan</th>
                        <th>Harga/Satuan</th>
                        <th>Status</th>
                        <th>Aksi</th>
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
                              {formatNumber(item.minimumStock)}
                            </span>
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>{item.unit}</td>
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
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEdit(item)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                                style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                onClick={() => openDelete(item._id, item.name)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                                style={{ color: "var(--stock-low)", border: "1px solid rgba(196,97,74,0.3)" }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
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
            <EmptyState onCreate={openCreate} label="bahan makanan" />
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modal === "create" || modal === "edit"}
        onClose={closeModal}
        title={modal === "create" ? "Tambah Bahan Makanan" : "Edit Bahan Makanan"}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="field col-span-2">
              <label>Nama Bahan</label>
              <input
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Contoh: Beras"
              />
            </div>
            <div className="field">
              <label>Kategori</label>
              <select value={form.category} onChange={(e) => setField("category", e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Satuan</label>
              <select value={form.unit} onChange={(e) => setField("unit", e.target.value)}>
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            {modal === "create" && (
              <div className="field">
                <label>Stok Awal</label>
                <input
                  type="number"
                  value={form.currentStock}
                  onChange={(e) => setField("currentStock", e.target.value)}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            )}
            <div className="field">
              <label>Stok Minimum</label>
              <input
                type="number"
                value={form.minimumStock}
                onChange={(e) => setField("minimumStock", e.target.value)}
                placeholder="0"
                min="0"
                step="0.1"
              />
            </div>
            <div className="field">
              <label>Harga / Satuan (Rp)</label>
              <input
                type="number"
                value={form.costPerUnit}
                onChange={(e) => setField("costPerUnit", e.target.value)}
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={closeModal} className="btn-ghost">Batal</button>
            <button onClick={handleSave} className="btn-primary" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : modal === "create" ? "Simpan" : "Update"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal open={modal === "delete"} onClose={closeModal} title="Hapus Bahan">
        <div className="flex flex-col gap-4">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Yakin ingin menghapus{" "}
            <span className="font-syne font-700" style={{ color: "var(--text-primary)" }}>
              {deleteName}
            </span>
            ? Semua resep yang menggunakan bahan ini juga akan dihapus.
          </p>
          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button onClick={closeModal} className="btn-ghost">Batal</button>
            <button onClick={handleDelete} className="btn-danger" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : "Hapus"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function EmptyState({ onCreate, label }: { onCreate: () => void; label: string }) {
  return (
    <div
      className="rounded-xl border p-12 text-center"
      style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
    >
      <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
        Belum ada data {label}.
      </p>
      <button onClick={onCreate} className="btn-primary">
        <Plus size={13} className="mr-2 inline" />
        Tambah Pertama
      </button>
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
          <div className="skeleton h-4 w-12" />
          <div className="skeleton h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
