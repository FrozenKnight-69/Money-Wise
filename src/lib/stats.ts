import type { Filters, Transaction } from "../types";
import { isInRange } from "./dates";

export interface Totals {
  inPaise: number;
  outPaise: number;
  balancePaise: number;
}

export function totals(txs: Transaction[]): Totals {
  let inPaise = 0;
  let outPaise = 0;
  for (const t of txs) {
    if (t.type === "in") inPaise += t.amountPaise;
    else outPaise += t.amountPaise;
  }
  return { inPaise, outPaise, balancePaise: inPaise - outPaise };
}

export interface CategoryShare {
  category: string;
  paise: number;
  /** 0–100 */
  percent: number;
}

/** Expenses grouped by category, biggest first. */
export function expensesByCategory(txs: Transaction[]): CategoryShare[] {
  const map = new Map<string, number>();
  let total = 0;
  for (const t of txs) {
    if (t.type !== "out") continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amountPaise);
    total += t.amountPaise;
  }
  return [...map.entries()]
    .map(([category, paise]) => ({ category, paise, percent: total ? (paise / total) * 100 : 0 }))
    .sort((a, b) => b.paise - a.paise);
}

/** Newest first; same-day entries ordered by when they were added. */
export function sortNewestFirst(txs: Transaction[]): Transaction[] {
  return [...txs].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));
}

export function applyFilters(txs: Transaction[], f: Filters): Transaction[] {
  const q = f.query.trim().toLowerCase();
  return txs.filter((t) => {
    if (f.category && t.category !== f.category) return false;
    if (f.from && t.date < f.from) return false;
    if (f.to && t.date > f.to) return false;
    if (q && !`${t.note} ${t.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function sumInRange(txs: Transaction[], type: "in" | "out", range: { start: string; end: string }): number {
  return txs.filter((t) => t.type === type && isInRange(t.date, range)).reduce((s, t) => s + t.amountPaise, 0);
}
