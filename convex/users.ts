import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const login = mutation({
  args: {
    username: v.string(),
    password: v.string(),
  },
  handler: async (ctx, { username, password }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", username))
      .first();

    if (!user || user.password !== password) {
      throw new Error("Username atau password salah");
    }

    return {
      id: user._id,
      username: user.username,
      name: user.name,
      role: user.role,
    };
  },
});

export const seed = mutation({
  handler: async (ctx) => {
    const existing = await ctx.db.query("users").first();
    if (existing) return "Already seeded";

    await ctx.db.insert("users", {
      username: "management",
      password: "management123",
      role: "management",
      name: "Budi Santoso",
    });

    await ctx.db.insert("users", {
      username: "admin",
      password: "admin123",
      role: "admin",
      name: "Dewi Rahayu",
    });

    // Seed ingredients
    const berasId = await ctx.db.insert("ingredients", {
      name: "Beras",
      unit: "kg",
      currentStock: 50,
      minimumStock: 10,
      costPerUnit: 12000,
      category: "Karbohidrat",
      isActive: true,
    });
    const ayamId = await ctx.db.insert("ingredients", {
      name: "Ayam",
      unit: "kg",
      currentStock: 15,
      minimumStock: 5,
      costPerUnit: 35000,
      category: "Protein",
      isActive: true,
    });
    const telurId = await ctx.db.insert("ingredients", {
      name: "Telur",
      unit: "pcs",
      currentStock: 120,
      minimumStock: 24,
      costPerUnit: 2500,
      category: "Protein",
      isActive: true,
    });
    const bawangMerahId = await ctx.db.insert("ingredients", {
      name: "Bawang Merah",
      unit: "kg",
      currentStock: 8,
      minimumStock: 2,
      costPerUnit: 25000,
      category: "Bumbu",
      isActive: true,
    });
    const bawangPutihId = await ctx.db.insert("ingredients", {
      name: "Bawang Putih",
      unit: "kg",
      currentStock: 6,
      minimumStock: 2,
      costPerUnit: 30000,
      category: "Bumbu",
      isActive: true,
    });
    const kecapId = await ctx.db.insert("ingredients", {
      name: "Kecap Manis",
      unit: "liter",
      currentStock: 5,
      minimumStock: 1,
      costPerUnit: 18000,
      category: "Saus",
      isActive: true,
    });
    const minyakId = await ctx.db.insert("ingredients", {
      name: "Minyak Goreng",
      unit: "liter",
      currentStock: 20,
      minimumStock: 5,
      costPerUnit: 15000,
      category: "Minyak",
      isActive: true,
    });
    const gulaId = await ctx.db.insert("ingredients", {
      name: "Gula",
      unit: "kg",
      currentStock: 10,
      minimumStock: 2,
      costPerUnit: 14000,
      category: "Bumbu",
      isActive: true,
    });
    await ctx.db.insert("ingredients", {
      name: "Garam",
      unit: "kg",
      currentStock: 3,
      minimumStock: 1,
      costPerUnit: 5000,
      category: "Bumbu",
      isActive: true,
    });
    const tehId = await ctx.db.insert("ingredients", {
      name: "Teh",
      unit: "kg",
      currentStock: 2,
      minimumStock: 0.5,
      costPerUnit: 80000,
      category: "Minuman",
      isActive: true,
    });

    // Seed menu
    const nasiGorengId = await ctx.db.insert("menu", {
      name: "Nasi Goreng",
      category: "Makanan",
      price: 25000,
      isActive: true,
      description: "Nasi goreng spesial dengan telur",
    });
    const nasiAyamId = await ctx.db.insert("menu", {
      name: "Nasi Ayam",
      category: "Makanan",
      price: 30000,
      isActive: true,
      description: "Nasi putih dengan ayam goreng",
    });
    await ctx.db.insert("menu", {
      name: "Ayam Goreng",
      category: "Lauk",
      price: 20000,
      isActive: true,
      description: "Ayam goreng crispy bumbu rempah",
    });
    await ctx.db.insert("menu", {
      name: "Telur Dadar",
      category: "Lauk",
      price: 8000,
      isActive: true,
      description: "Telur dadar spesial",
    });
    await ctx.db.insert("menu", {
      name: "Es Teh Manis",
      category: "Minuman",
      price: 5000,
      isActive: true,
      description: "Teh manis dingin segar",
    });

    // Seed recipes — Nasi Goreng
    await ctx.db.insert("recipes", { menuId: nasiGorengId, ingredientId: berasId, quantity: 0.2, unit: "kg" });
    await ctx.db.insert("recipes", { menuId: nasiGorengId, ingredientId: telurId, quantity: 1, unit: "pcs" });
    await ctx.db.insert("recipes", { menuId: nasiGorengId, ingredientId: bawangMerahId, quantity: 0.01, unit: "kg" });
    await ctx.db.insert("recipes", { menuId: nasiGorengId, ingredientId: bawangPutihId, quantity: 0.005, unit: "kg" });
    await ctx.db.insert("recipes", { menuId: nasiGorengId, ingredientId: minyakId, quantity: 0.05, unit: "liter" });
    await ctx.db.insert("recipes", { menuId: nasiGorengId, ingredientId: kecapId, quantity: 0.02, unit: "liter" });

    // Seed recipes — Nasi Ayam
    await ctx.db.insert("recipes", { menuId: nasiAyamId, ingredientId: berasId, quantity: 0.2, unit: "kg" });
    await ctx.db.insert("recipes", { menuId: nasiAyamId, ingredientId: ayamId, quantity: 0.15, unit: "kg" });
    await ctx.db.insert("recipes", { menuId: nasiAyamId, ingredientId: bawangPutihId, quantity: 0.01, unit: "kg" });
    await ctx.db.insert("recipes", { menuId: nasiAyamId, ingredientId: minyakId, quantity: 0.05, unit: "liter" });

    return "Seeded successfully";
  },
});

export const getAll = query({
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});
