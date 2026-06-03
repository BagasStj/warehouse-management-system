"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";

type MenuWithAvailability = {
  _id: Id<"menu">;
  _creationTime: number;
  name: string;
  category: string;
  price: number;
  isActive: boolean;
  description?: string;
  imageUrl?: string;
  isAvailable: boolean;
  stockIssues: string[];
};
import { formatCurrency } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { UtensilsCrossed, Plus, Pencil, Trash2, Loader2, ToggleLeft, ToggleRight } from "lucide-react";

const CATEGORIES = ["Makanan", "Lauk", "Minuman", "Snack", "Dessert"];

type MenuForm = {
  name: string;
  category: string;
  price: string;
  description: string;
  imageUrl: string;
};

const emptyForm: MenuForm = {
  name: "",
  category: "Makanan",
  price: "",
  description: "",
  imageUrl: "",
};

export default function MenuPage() {
  const menus = useQuery(api.menu.listWithAvailability);
  const createMutation = useMutation(api.menu.create);
  const updateMutation = useMutation(api.menu.update);
  const removeMutation = useMutation(api.menu.remove);

  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [form, setForm] = useState<MenuForm>(emptyForm);
  const [editId, setEditId] = useState<Id<"menu"> | null>(null);
  const [deleteId, setDeleteId] = useState<Id<"menu"> | null>(null);
  const [deleteName, setDeleteName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openCreate() {
    setForm(emptyForm);
    setError("");
    setModal("create");
  }

  function openEdit(item: MenuWithAvailability) {
    setForm({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description ?? "",
      imageUrl: item.imageUrl ?? "",
    });
    setEditId(item._id);
    setError("");
    setModal("edit");
  }

  function openDelete(id: Id<"menu">, name: string) {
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

  function setField(key: keyof MenuForm, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSave() {
    if (!form.name.trim()) return setError("Nama menu wajib diisi");
    const price = parseFloat(form.price);
    if (isNaN(price) || price < 0) return setError("Harga tidak valid");

    setSaving(true);
    setError("");
    try {
      if (modal === "create") {
        await createMutation({
          name: form.name.trim(),
          category: form.category,
          price,
          description: form.description || undefined,
          imageUrl: form.imageUrl || undefined,
        });
      } else if (modal === "edit" && editId) {
        await updateMutation({
          id: editId,
          name: form.name.trim(),
          category: form.category,
          price,
          description: form.description || undefined,
          imageUrl: form.imageUrl || undefined,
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

  async function toggleActive(id: Id<"menu">, current: boolean) {
    await updateMutation({ id, isActive: !current });
  }

  const categories = menus ? [...new Set(menus.map((m) => m.category))].sort() : [];

  return (
    <div className="p-8 fade-in">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <UtensilsCrossed size={18} style={{ color: "var(--text-data)" }} />
            <h1 className="font-syne text-2xl font-800 tracking-tight" style={{ color: "var(--text-primary)" }}>
              Menu
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Kelola menu, harga, dan status ketersediaan
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={14} />
          Tambah Menu
        </button>
      </div>

      {menus === undefined ? (
        <SkeletonTable />
      ) : (
        <div className="flex flex-col gap-6">
          {categories.map((cat, ci) => {
            const items = menus.filter((m) => m.category === cat);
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
                        <th>Nama Menu</th>
                        <th>Deskripsi</th>
                        <th>Harga</th>
                        <th>Ketersediaan</th>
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
                                item.isAvailable
                                  ? { color: "var(--stock-ok)", background: "var(--stock-ok-bg)" }
                                  : { color: "var(--stock-low)", background: "var(--stock-low-bg)" }
                              }
                            >
                              {item.isAvailable ? "TERSEDIA" : "SOLD OUT"}
                            </span>
                          </td>
                          <td>
                            <button
                              onClick={() => toggleActive(item._id, item.isActive)}
                              className="flex items-center gap-1.5 text-[10px] font-syne font-600"
                              style={{ color: item.isActive ? "var(--stock-ok)" : "var(--text-secondary)" }}
                            >
                              {item.isActive ? (
                                <ToggleRight size={16} />
                              ) : (
                                <ToggleLeft size={16} />
                              )}
                              {item.isActive ? "AKTIF" : "NONAKTIF"}
                            </button>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEdit(item)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center"
                                style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                onClick={() => openDelete(item._id, item.name)}
                                className="w-7 h-7 rounded-lg flex items-center justify-center"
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
          {menus.length === 0 && (
            <div className="rounded-xl border p-12 text-center" style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}>
              <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>Belum ada menu.</p>
              <button onClick={openCreate} className="btn-primary">
                <Plus size={13} className="mr-2 inline" />Tambah Menu
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modal === "create" || modal === "edit"}
        onClose={closeModal}
        title={modal === "create" ? "Tambah Menu" : "Edit Menu"}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="field col-span-2">
              <label>Nama Menu</label>
              <input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Contoh: Nasi Goreng" />
            </div>
            <div className="field">
              <label>Kategori</label>
              <select value={form.category} onChange={(e) => setField("category", e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Harga (Rp)</label>
              <input type="number" value={form.price} onChange={(e) => setField("price", e.target.value)} placeholder="0" min="0" />
            </div>
            <div className="field col-span-2">
              <label>Deskripsi</label>
              <input value={form.description} onChange={(e) => setField("description", e.target.value)} placeholder="Deskripsi singkat menu" />
            </div>
            <div className="field col-span-2">
              <label>URL Gambar (opsional)</label>
              <input value={form.imageUrl} onChange={(e) => setField("imageUrl", e.target.value)} placeholder="https://..." />
            </div>
          </div>
          {error && <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={closeModal} className="btn-ghost">Batal</button>
            <button onClick={handleSave} className="btn-primary" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : modal === "create" ? "Simpan" : "Update"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal open={modal === "delete"} onClose={closeModal} title="Hapus Menu">
        <div className="flex flex-col gap-4">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Yakin hapus <span className="font-syne font-700" style={{ color: "var(--text-primary)" }}>{deleteName}</span>? Resep terkait juga akan dihapus.
          </p>
          {error && <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>{error}</p>}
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
