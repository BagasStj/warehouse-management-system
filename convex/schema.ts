import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    username: v.string(),
    password: v.string(),
    role: v.union(v.literal("management"), v.literal("admin")),
    name: v.string(),
  }).index("by_username", ["username"]),

  ingredients: defineTable({
    name: v.string(),
    unit: v.string(),
    currentStock: v.number(),
    minimumStock: v.number(),
    costPerUnit: v.number(),
    category: v.string(),
    isActive: v.boolean(),
  }),

  menu: defineTable({
    name: v.string(),
    category: v.string(),
    price: v.number(),
    imageUrl: v.optional(v.string()),
    isActive: v.boolean(),
    description: v.optional(v.string()),
  }),

  recipes: defineTable({
    menuId: v.id("menu"),
    ingredientId: v.id("ingredients"),
    quantity: v.number(),
    unit: v.string(),
  })
    .index("by_menu", ["menuId"])
    .index("by_ingredient", ["ingredientId"]),

  stockTransactions: defineTable({
    ingredientId: v.id("ingredients"),
    type: v.union(
      v.literal("in"),
      v.literal("out"),
      v.literal("adjustment"),
      v.literal("opname")
    ),
    quantity: v.number(),
    previousStock: v.number(),
    newStock: v.number(),
    reason: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  }).index("by_ingredient", ["ingredientId"]),
});
