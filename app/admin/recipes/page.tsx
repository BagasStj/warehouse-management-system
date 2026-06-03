"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { type Id } from "@/convex/_generated/dataModel";
import { formatNumber } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { BookOpen, Plus, Trash2, Loader2, ChevronDown, ChevronUp } from "lucide-react";

export default function RecipesPage() {
  const menus = useQuery(api.menu.list);
  const allRecipes = useQuery(api.recipes.listAll);
  const ingredients = useQuery(api.ingredients.list);
  const upsertMutation = useMutation(api.recipes.upsert);
  const removeItemMutation = useMutation(api.recipes.removeItem);

  const [selectedMenu, setSelectedMenu] = useState<Id<"menu"> | null>(null);
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    ingredientId: "" as Id<"ingredients"> | "",
    quantity: "",
    unit: "kg",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleMenu(id: string) {
    setExpandedMenus((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function openAddRecipe(menuId: Id<"menu">) {
    setSelectedMenu(menuId);
    setForm({ ingredientId: "", quantity: "", unit: "kg" });
    setError("");
    setModal(true);
  }

  async function handleSave() {
    if (!selectedMenu || !form.ingredientId) return setError("Pilih bahan makanan");
    const quantity = parseFloat(form.quantity);
    if (isNaN(quantity) || quantity <= 0) return setError("Jumlah tidak valid");

    setSaving(true);
    setError("");
    try {
      await upsertMutation({
        menuId: selectedMenu,
        ingredientId: form.ingredientId as Id<"ingredients">,
        quantity,
        unit: form.unit,
      });
      setModal(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(id: Id<"recipes">) {
    await removeItemMutation({ id });
  }

  // Group recipes by menu
  const recipesByMenu = new Map<string, typeof allRecipes>();
  if (allRecipes) {
    for (const r of allRecipes) {
      const key = r.menuId.toString();
      if (!recipesByMenu.has(key)) recipesByMenu.set(key, []);
      recipesByMenu.get(key)!.push(r);
    }
  }

  const selectedIngredient = ingredients?.find((i) => i._id === form.ingredientId);

  return (
    <div className="p-8 fade-in">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <BookOpen size={18} style={{ color: "var(--text-data)" }} />
            <h1 className="font-syne text-2xl font-800 tracking-tight" style={{ color: "var(--text-primary)" }}>
              Resep / BOM
            </h1>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Bill of Materials — bahan yang digunakan per porsi menu
          </p>
        </div>
      </div>

      {/* Menu accordion list */}
      {menus === undefined || allRecipes === undefined ? (
        <SkeletonList />
      ) : (
        <div className="flex flex-col gap-3">
          {menus.map((menu, mi) => {
            const menuRecipes = recipesByMenu.get(menu._id.toString()) ?? [];
            const expanded = expandedMenus.has(menu._id.toString());
            return (
              <div
                key={menu._id}
                className="rounded-xl border overflow-hidden fade-in"
                style={{
                  background: "var(--bg-card)",
                  borderColor: "var(--border)",
                  animationDelay: `${mi * 0.05}s`,
                }}
              >
                {/* Header — div instead of button to avoid nested button violation */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleMenu(menu._id.toString())}
                  onKeyDown={(e) => e.key === "Enter" && toggleMenu(menu._id.toString())}
                  className="w-full px-5 py-4 flex items-center justify-between cursor-pointer transition-colors hover:bg-[rgba(212,137,26,0.04)]"
                  style={{ userSelect: "none" }}
                >
                  <div>
                    <p className="font-syne font-700 text-sm" style={{ color: "var(--text-primary)" }}>
                      {menu.name}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                      {menu.category} · {menuRecipes.length} bahan
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openAddRecipe(menu._id);
                      }}
                      className="flex items-center gap-1.5 text-[10px] px-3 py-1.5 rounded-lg font-syne font-600"
                      style={{
                        background: "rgba(180,120,30,0.1)",
                        color: "var(--text-data)",
                        border: "1px solid rgba(180,120,30,0.25)",
                      }}
                    >
                      <Plus size={11} />
                      Tambah Bahan
                    </button>
                    {expanded ? (
                      <ChevronUp size={15} style={{ color: "var(--text-secondary)" }} />
                    ) : (
                      <ChevronDown size={15} style={{ color: "var(--text-secondary)" }} />
                    )}
                  </div>
                </div>

                {/* Recipe items */}
                {expanded && (
                  <div className="border-t" style={{ borderColor: "var(--border)" }}>
                    {menuRecipes.length === 0 ? (
                      <div
                        className="px-5 py-6 text-center text-xs"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Belum ada bahan dalam resep ini.{" "}
                        <button
                          onClick={() => openAddRecipe(menu._id)}
                          style={{ color: "var(--text-data)" }}
                        >
                          Tambah sekarang →
                        </button>
                      </div>
                    ) : (
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Nama Bahan</th>
                            <th>Kategori</th>
                            <th>Jumlah / Porsi</th>
                            <th>Satuan</th>
                            <th>Stok Tersedia</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {menuRecipes.map((recipe) => (
                            <tr key={recipe._id}>
                              <td>
                                <span className="font-syne font-600 text-xs" style={{ color: "var(--text-primary)" }}>
                                  {recipe.ingredient?.name ?? "—"}
                                </span>
                              </td>
                              <td style={{ color: "var(--text-secondary)" }}>
                                {recipe.ingredient?.category ?? "—"}
                              </td>
                              <td>
                                <span className="num">{formatNumber(recipe.quantity)}</span>
                              </td>
                              <td style={{ color: "var(--text-secondary)" }}>
                                {recipe.unit}
                              </td>
                              <td>
                                {recipe.ingredient ? (
                                  <span
                                    className="num"
                                    style={{
                                      color:
                                        recipe.ingredient.currentStock >= recipe.quantity
                                          ? "var(--stock-ok)"
                                          : "var(--stock-low)",
                                    }}
                                  >
                                    {formatNumber(recipe.ingredient.currentStock)} {recipe.ingredient.unit}
                                  </span>
                                ) : "—"}
                              </td>
                              <td>
                                <button
                                  onClick={() => handleRemove(recipe._id)}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                                  style={{ color: "var(--stock-low)", border: "1px solid rgba(196,97,74,0.3)" }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {menus.length === 0 && (
            <div
              className="rounded-xl border p-12 text-center"
              style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
            >
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                Belum ada menu. Buat menu terlebih dahulu.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Add Recipe Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Tambah Bahan ke Resep">
        <div className="flex flex-col gap-4">
          <div className="field">
            <label>Bahan Makanan</label>
            <select
              value={form.ingredientId}
              onChange={(e) => {
                const ing = ingredients?.find((i) => i._id === e.target.value);
                setForm((f) => ({
                  ...f,
                  ingredientId: e.target.value as Id<"ingredients">,
                  unit: ing?.unit ?? f.unit,
                }));
              }}
            >
              <option value="">Pilih bahan...</option>
              {ingredients?.map((i) => (
                <option key={i._id} value={i._id}>
                  {i.name} — stok: {formatNumber(i.currentStock)} {i.unit}
                </option>
              ))}
            </select>
          </div>

          {selectedIngredient && (
            <div
              className="px-3 py-2 rounded-lg text-xs"
              style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
            >
              Stok tersedia:{" "}
              <span className="num" style={{ color: "var(--text-data)" }}>
                {formatNumber(selectedIngredient.currentStock)} {selectedIngredient.unit}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="field">
              <label>Jumlah / Porsi</label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                placeholder="0"
                min="0"
                step="0.001"
              />
            </div>
            <div className="field">
              <label>Satuan</label>
              <input
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                placeholder="kg"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ color: "var(--stock-low)", background: "var(--stock-low-bg)" }}>
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-ghost">Batal</button>
            <button onClick={handleSave} className="btn-primary" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : "Simpan"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="flex flex-col gap-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-xl border p-4" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <div className="skeleton h-5 w-40 mb-2" />
          <div className="skeleton h-3 w-24" />
        </div>
      ))}
    </div>
  );
}
