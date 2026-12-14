import type { AppState, Transaction } from "../types";
import { addDays } from "../lib/dates";

// [daysAgo, type, category, rupees, note] — entirely fictional
const ROWS: [number, "in" | "out", string, number, string][] = [
  [27, "in", "Pocket money", 2000, "Monthly pocket money"],
  [26, "out", "Food & snacks", 120, "Canteen lunch"],
  [24, "out", "Books", 350, "Maths guide"],
  [22, "out", "Entertainment", 250, "Movie with friends"],
  [20, "out", "Travel", 80, "Bus pass top-up"],
  [18, "out", "Food & snacks", 90, "Samosa and chai"],
  [15, "in", "Gift", 500, "Birthday gift from uncle"],
  [13, "out", "Food & snacks", 150, "Pizza share"],
  [11, "out", "Travel", 60, "Auto fare"],
  [9, "out", "Food & snacks", 70, "Snacks after class"],
  [7, "in", "Pocket money", 500, "Weekly top-up"],
  [6, "out", "Entertainment", 199, "Game top-up"],
  [4, "out", "Food & snacks", 110, "Canteen"],
  [3, "out", "Books", 120, "Notebooks"],
  [2, "out", "Food & snacks", 60, "Juice and chips"],
  [5, "out", "Travel", 40, "Bus"],
];

export function buildSampleState(today: string): AppState {
  const base = Date.now();
  const transactions: Transaction[] = ROWS.map(([ago, type, category, rupees, note], i) => ({
    id: crypto.randomUUID(),
    date: addDays(today, -ago),
    type,
    category,
    amountPaise: rupees * 100,
    note,
    createdAt: base - (ROWS.length - i),
  }));
  return {
    version: 1,
    transactions,
    budgetPaise: 2000 * 100,
    goal: { name: "New headphones", targetPaise: 2000 * 100, targetDate: addDays(today, 20), createdAt: today },
  };
}
