import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getByMenu = query({
  args: { menuId: v.id("menu") },
  handler: async (ctx, { menuId }) => {
    const recipes = await ctx.db
      .query("recipes")
      .withIndex("by_menu", (q) => q.eq("menuId", menuId))
      .collect();

    return await Promise.all(
      recipes.map(async (recipe) => {
        const ingredient = await ctx.db.get(recipe.ingredientId);
        return { ...recipe, ingredient };
      })
    );
  },
});

export const listAll = query({
  handler: async (ctx) => {
    const recipes = await ctx.db.query("recipes").collect();
    const menus = await ctx.db.query("menu").collect();
    const ingredients = await ctx.db.query("ingredients").collect();

    const menuMap = new Map(menus.map((m) => [m._id.toString(), m]));
    const ingredientMap = new Map(ingredients.map((i) => [i._id.toString(), i]));

    return recipes.map((r) => ({
      ...r,
      menu: menuMap.get(r.menuId.toString()),
      ingredient: ingredientMap.get(r.ingredientId.toString()),
    }));
  },
});

export const upsert = mutation({
  args: {
    menuId: v.id("menu"),
    ingredientId: v.id("ingredients"),
    quantity: v.number(),
    unit: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("recipes")
      .withIndex("by_menu", (q) => q.eq("menuId", args.menuId))
      .filter((q) => q.eq(q.field("ingredientId"), args.ingredientId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        quantity: args.quantity,
        unit: args.unit,
      });
    } else {
      await ctx.db.insert("recipes", args);
    }
  },
});

export const removeItem = mutation({
  args: { id: v.id("recipes") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

export const removeAllForMenu = mutation({
  args: { menuId: v.id("menu") },
  handler: async (ctx, { menuId }) => {
    const recipes = await ctx.db
      .query("recipes")
      .withIndex("by_menu", (q) => q.eq("menuId", menuId))
      .collect();
    await Promise.all(recipes.map((r) => ctx.db.delete(r._id)));
  },
});
