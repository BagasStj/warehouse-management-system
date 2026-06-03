import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  handler: async (ctx) => {
    return await ctx.db.query("menu").collect();
  },
});

export const listWithAvailability = query({
  handler: async (ctx) => {
    const menus = await ctx.db.query("menu").collect();
    const recipes = await ctx.db.query("recipes").collect();
    const ingredients = await ctx.db.query("ingredients").collect();

    const ingredientMap = new Map(ingredients.map((i) => [i._id.toString(), i]));

    return menus.map((menu) => {
      const menuRecipes = recipes.filter((r) => r.menuId === menu._id);

      let isAvailable = menu.isActive;
      const stockIssues: string[] = [];

      for (const recipe of menuRecipes) {
        const ingredient = ingredientMap.get(recipe.ingredientId.toString());
        if (!ingredient || ingredient.currentStock < recipe.quantity) {
          isAvailable = false;
          stockIssues.push(ingredient?.name ?? "Unknown");
        }
      }

      return { ...menu, isAvailable, stockIssues };
    });
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    category: v.string(),
    price: v.number(),
    description: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("menu", { ...args, isActive: true });
  },
});

export const update = mutation({
  args: {
    id: v.id("menu"),
    name: v.optional(v.string()),
    category: v.optional(v.string()),
    price: v.optional(v.number()),
    description: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, { id, ...updates }) => {
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("menu") },
  handler: async (ctx, { id }) => {
    const recipes = await ctx.db
      .query("recipes")
      .withIndex("by_menu", (q) => q.eq("menuId", id))
      .collect();
    await Promise.all(recipes.map((r) => ctx.db.delete(r._id)));
    await ctx.db.delete(id);
  },
});
