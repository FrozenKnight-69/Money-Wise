import type { AppState, Goal, Transaction } from "../types";
import { isValidISODate } from "../lib/dates";

export const STORAGE_KEY = "moneywise:v1";
export const EMPTY_STATE: AppState = { version: 1, transactions: [], goal: null, budgetPaise: null };

function isTransaction(x: unknown): x is Transaction {
  const t = x as Transaction;
  return (
    !!t &&
    typeof t.id === "string" &&
    typeof t.date === "string" &&
    isValidISODate(t.date) &&
    (t.type === "in" || t.type === "out") &&
    typeof t.category === "string" &&
    Number.isSafeInteger(t.amountPaise) &&
    t.amountPaise > 0 &&
    typeof t.note === "string" &&
    typeof t.createdAt === "number"
  );
}

function isGoal(x: unknown): x is Goal {
  const g = x as Goal;
  return (
    !!g &&
    typeof g.name === "string" &&
    Number.isSafeInteger(g.targetPaise) &&
    g.targetPaise > 0 &&
    isValidISODate(g.targetDate) &&
    isValidISODate(g.createdAt)
  );
}

/** Read saved data. Anything missing, blocked or corrupt falls back to an empty state instead of crashing. */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || !Array.isArray(data.transactions)) return EMPTY_STATE;
    return {
      version: 1,
      transactions: data.transactions.filter(isTransaction),
      goal: isGoal(data.goal) ? data.goal : null,
      budgetPaise: Number.isSafeInteger(data.budgetPaise) && data.budgetPaise > 0 ? data.budgetPaise : null,
    };
  } catch {
    return EMPTY_STATE;
  }
}

/** Returns false if the browser refused the write (private mode, quota, blocked storage). */
export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
