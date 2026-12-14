import type { AppState, SmartAlert } from "../types";
import { diffDays, lastWeekRange, previousWeekRange } from "./dates";
import { formatINR } from "./money";
import { goalProgress } from "./goal";
import { budgetProgress } from "./budget";
import { noSpendStreak } from "./streak";
import { expensesByCategory, sumInRange, totals } from "./stats";

export const INACTIVE_AFTER_DAYS = 3;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Smart alerts derived from the current data and today's date. */
export function buildAlerts(state: AppState, today: string): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const { transactions, goal } = state;
  const { balancePaise } = totals(transactions);

  // 1. Goal: daily amount needed (uses dates)
  if (goal) {
    const g = goalProgress(goal, balancePaise, today);
    if (g.status === "reached") {
      alerts.push({ id: "goal", tone: "good", message: "You've reached your savings goal. Well done!" });
    } else if (g.status === "overdue") {
      alerts.push({
        id: "goal",
        tone: "warn",
        message: `Your goal date has passed and you're ${formatINR(g.remainingPaise)} short. Set a new date to keep going.`,
      });
    } else {
      alerts.push({
        id: "goal",
        tone: "info",
        message: `Save ${formatINR(g.perDayPaise!)} a day to reach your goal in ${plural(g.daysLeft, "day")}.`,
      });
    }
  } else {
    alerts.push({ id: "goal", tone: "info", message: "Set a savings goal and MoneyWise will tell you how much to save each day." });
  }

  // 2. Biggest spending category (share of all recorded expenses)
  const byCategory = expensesByCategory(transactions);
  if (byCategory.length > 0) {
    const top = byCategory[0];
    const pct = Math.round(top.percent);
    alerts.push({
      id: "category",
      tone: pct >= 40 ? "warn" : "info",
      message: `${top.category} ${/s$/.test(top.category) ? "are" : "is"} ${pct}% of your spending.`,
    });
  }

  // 3. Monthly budget (uses dates: this calendar month, days left)
  if (state.budgetPaise) {
    const b = budgetProgress(state.budgetPaise, transactions, today);
    if (b.status === "over") {
      alerts.push({ id: "budget", tone: "warn", message: `You're ${formatINR(b.overPaise)} over your ${formatINR(state.budgetPaise)} monthly budget.` });
    } else if (b.status === "near") {
      alerts.push({ id: "budget", tone: "warn", message: `You've used ${Math.round(b.percent)}% of your monthly budget. ${formatINR(b.remainingPaise)} left for ${plural(b.daysLeft, "day")}.` });
    } else {
      alerts.push({ id: "budget", tone: "info", message: `${formatINR(b.remainingPaise)} left in this month's budget — about ${formatINR(b.perDayPaise!)} a day.` });
    }
  }

  // 4. Inactivity (uses dates)
  if (transactions.length === 0) {
    alerts.push({ id: "inactive", tone: "info", message: "No entries yet. Add your first one to get started." });
  } else {
    const latest = transactions.reduce((m, t) => (t.date > m ? t.date : m), transactions[0].date);
    const gap = diffDays(latest, today);
    if (gap >= INACTIVE_AFTER_DAYS) {
      alerts.push({
        id: "inactive",
        tone: "warn",
        message: `You haven't logged anything for ${plural(gap, "day")}. Add what you've spent or received.`,
      });
    }
  }

  // 5. No-spend streak
  const streak = noSpendStreak(transactions, today);
  if (streak.current >= 2) {
    alerts.push({ id: "streak", tone: "good", message: `You're on a ${streak.current}-day no-spend streak. Keep it going!` });
  }

  // 6. This week (last 7 days incl. today) vs the 7 days before
  if (transactions.length > 0) {
    const spentNow = sumInRange(transactions, "out", lastWeekRange(today));
    const spentBefore = sumInRange(transactions, "out", previousWeekRange(today));
    if (spentNow > 0 && spentBefore > 0) {
      const change = Math.round(((spentNow - spentBefore) / spentBefore) * 100);
      if (change >= 10) {
        alerts.push({ id: "week", tone: "warn", message: `You spent ${formatINR(spentNow)} in the last 7 days, ${change}% more than the 7 days before.` });
      } else if (change <= -10) {
        alerts.push({ id: "week", tone: "good", message: `You spent ${formatINR(spentNow)} in the last 7 days, ${Math.abs(change)}% less than the 7 days before.` });
      }
    }
  }

  // 7. Overspending
  if (transactions.length > 0 && balancePaise < 0) {
    alerts.push({ id: "negative", tone: "warn", message: `You've spent ${formatINR(-balancePaise)} more than you've received.` });
  }

  return alerts;
}

const TONE_ORDER: Record<string, number> = { warn: 0, good: 1, info: 2 };

/**
 * The few alerts shown on the dashboard: the goal and category alerts always, then the most
 * important of the rest (warnings first). The full list lives in buildAlerts().
 */
export function dashboardAlerts(alerts: SmartAlert[], max = 3): SmartAlert[] {
  const core = alerts.filter((a) => a.id === "goal" || a.id === "category");
  const rest = alerts.filter((a) => a.id !== "goal" && a.id !== "category").sort((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone]);
  return [...core, ...rest].slice(0, max);
}
