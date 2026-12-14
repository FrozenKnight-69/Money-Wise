import { diffDays } from "./dates";
import type { Goal } from "../types";

export type GoalStatus = "reached" | "active" | "overdue";

export interface GoalProgress {
  savedPaise: number;
  remainingPaise: number;
  /** 0–100, clamped */
  percent: number;
  daysLeft: number;
  /** Amount to set aside each day (rounded up to whole rupees' worth of paise); null if not applicable */
  perDayPaise: number | null;
  status: GoalStatus;
}

/**
 * Progress towards a goal. "Saved" is the current balance (money received − money spent),
 * never below zero.
 */
export function goalProgress(goal: Goal, balancePaise: number, today: string): GoalProgress {
  const savedPaise = Math.max(0, balancePaise);
  const remainingPaise = Math.max(0, goal.targetPaise - savedPaise);
  const percent = Math.min(100, (savedPaise / goal.targetPaise) * 100);
  const daysLeft = diffDays(today, goal.targetDate);

  if (remainingPaise === 0) {
    return { savedPaise, remainingPaise, percent: 100, daysLeft, perDayPaise: null, status: "reached" };
  }
  if (daysLeft <= 0) {
    return { savedPaise, remainingPaise, percent, daysLeft, perDayPaise: null, status: "overdue" };
  }
  // Round up to a whole rupee so the suggested daily amount always reaches the target.
  const perDayPaise = Math.ceil(remainingPaise / daysLeft / 100) * 100;
  return { savedPaise, remainingPaise, percent, daysLeft, perDayPaise, status: "active" };
}
