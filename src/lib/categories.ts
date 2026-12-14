export const INCOME_CATEGORIES = ["Pocket money", "Gift", "Other"] as const;
export const EXPENSE_CATEGORIES = ["Food & snacks", "Travel", "Books", "Entertainment", "Other"] as const;

export const ALL_CATEGORIES: string[] = Array.from(new Set<string>([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]));

export function categoriesFor(type: "in" | "out"): readonly string[] {
  return type === "in" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

// Fixed colours so a category keeps its colour as data changes. Mid-tone, readable on white.
export const CATEGORY_COLORS: Record<string, string> = {
  "Food & snacks": "#e8590c",
  Travel: "#1c7ed6",
  Books: "#7048e8",
  Entertainment: "#d6336c",
  Other: "#64748b",
};
export const colorFor = (c: string) => CATEGORY_COLORS[c] ?? "#64748b";

const ICONS: Record<string, string> = {
  "Pocket money": "💰",
  Gift: "🎁",
  "Food & snacks": "🍔",
  Travel: "🚌",
  Books: "📚",
  Entertainment: "🎮",
  Other: "✨",
};
export const iconFor = (c: string) => ICONS[c] ?? "✨";
