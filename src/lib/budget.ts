import type { Transaction } from "../types";
import { diffDays, monthRange } from "./dates";
import { sumInRange } from "./stats";

export const NEAR_BUDGET_PERCENT = 80;

export type BudgetStatus = "ok" | "near" | "over";

export interface BudgetProgress {
  spentPaise: number;
  remainingPaise: number;
  overPaise: number;
  /** Not clamped: 120 means 20% over */
  percent: number;
  status: BudgetStatus;
  /** Days left this month, including today */
  daysLeft: number;
  /** Safe daily spend (whole rupees, rounded down); null once over budget */
  perDayPaise: number | null;
}

/** Spending so far in the current calendar month against a monthly budget. */
export function budgetProgress(budgetPaise: number, txs: Transaction[], today: string): BudgetProgress {
  const range = monthRange(today);
  const spentPaise = sumInRange(txs, "out", { start: range.start, end: today });
  const remainingPaise = Math.max(0, budgetPaise - spentPaise);
  const overPaise = Math.max(0, spentPaise - budgetPaise);
  const percent = (spentPaise / budgetPaise) * 100;
  const status: BudgetStatus = spentPaise > budgetPaise ? "over" : percent >= NEAR_BUDGET_PERCENT ? "near" : "ok";
  const daysLeft = diffDays(today, range.end) + 1;
  const perDayPaise = status === "over" ? null : Math.floor(remainingPaise / daysLeft / 100) * 100;
  return { spentPaise, remainingPaise, overPaise, percent, status, daysLeft, perDayPaise };
}
