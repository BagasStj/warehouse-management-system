import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  handler: async (ctx) => {
    return await ctx.db.query("ingredients").collect();
  },
});

export const getById = query({
  args: { id: v.id("ingredients") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    unit: v.string(),
    currentStock: v.number(),
    minimumStock: v.number(),
    costPerUnit: v.number(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ingredients", { ...args, isActive: true });
  },
});

export const update = mutation({
  args: {
    id: v.id("ingredients"),
    name: v.optional(v.string()),
    unit: v.optional(v.string()),
    minimumStock: v.optional(v.number()),
    costPerUnit: v.optional(v.number()),
    category: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, { id, ...updates }) => {
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("ingredients") },
  handler: async (ctx, { id }) => {
    // Remove recipes that use this ingredient first
    const recipes = await ctx.db
      .query("recipes")
      .withIndex("by_ingredient", (q) => q.eq("ingredientId", id))
      .collect();
    await Promise.all(recipes.map((r) => ctx.db.delete(r._id)));
    await ctx.db.delete(id);
  },
});

export const stockIn = mutation({
  args: {
    id: v.id("ingredients"),
    quantity: v.number(),
    reason: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, { id, quantity, reason, createdBy }) => {
    const ingredient = await ctx.db.get(id);
    if (!ingredient) throw new Error("Ingredient not found");

    const previousStock = ingredient.currentStock;
    const newStock = previousStock + quantity;

    await ctx.db.patch(id, { currentStock: newStock });
    await ctx.db.insert("stockTransactions", {
      ingredientId: id,
      type: "in",
      quantity,
      previousStock,
      newStock,
      reason,
      createdBy,
    });

    return newStock;
  },
});

export const stockAdjustment = mutation({
  args: {
    id: v.id("ingredients"),
    newStock: v.number(),
    reason: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, { id, newStock, reason, createdBy }) => {
    const ingredient = await ctx.db.get(id);
    if (!ingredient) throw new Error("Ingredient not found");

    const previousStock = ingredient.currentStock;
    const quantity = newStock - previousStock;

    await ctx.db.patch(id, { currentStock: newStock });
    await ctx.db.insert("stockTransactions", {
      ingredientId: id,
      type: "adjustment",
      quantity,
      previousStock,
      newStock,
      reason,
      createdBy,
    });
  },
});

export const getTransactions = query({
  args: { ingredientId: v.id("ingredients") },
  handler: async (ctx, { ingredientId }) => {
    return await ctx.db
      .query("stockTransactions")
      .withIndex("by_ingredient", (q) => q.eq("ingredientId", ingredientId))
      .order("desc")
      .take(20);
  },
});

export const getAllTransactions = query({
  handler: async (ctx) => {
    const transactions = await ctx.db
      .query("stockTransactions")
      .order("desc")
      .take(50);

    const withIngredients = await Promise.all(
      transactions.map(async (t) => {
        const ingredient = await ctx.db.get(t.ingredientId);
        return { ...t, ingredientName: ingredient?.name ?? "—" };
      })
    );

    return withIngredients;
  },
});
