import type { Category } from "./types";

export interface CategoryMeta {
  label: Category;
  color: string; // hex used in charts
  emoji: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Income: { label: "Income", color: "#34d399", emoji: "\u{1F4B0}" },
  Housing: { label: "Housing", color: "#818cf8", emoji: "\u{1F3E0}" },
  Groceries: { label: "Groceries", color: "#22d3ee", emoji: "\u{1F6D2}" },
  Dining: { label: "Dining", color: "#fb923c", emoji: "\u{1F37D}" },
  Transportation: { label: "Transportation", color: "#f472b6", emoji: "\u{1F697}" },
  Utilities: { label: "Utilities", color: "#facc15", emoji: "\u{1F4A1}" },
  Subscriptions: { label: "Subscriptions", color: "#a78bfa", emoji: "\u{1F501}" },
  Shopping: { label: "Shopping", color: "#38bdf8", emoji: "\u{1F6CD}" },
  Entertainment: { label: "Entertainment", color: "#f87171", emoji: "\u{1F3AC}" },
  Health: { label: "Health", color: "#4ade80", emoji: "\u{1FA7A}" },
  Travel: { label: "Travel", color: "#2dd4bf", emoji: "\u{2708}" },
  Other: { label: "Other", color: "#94a3b8", emoji: "\u{1F4CC}" },
};

export const SPEND_CATEGORIES: Category[] = (
  Object.keys(CATEGORY_META) as Category[]
).filter((c) => c !== "Income");
