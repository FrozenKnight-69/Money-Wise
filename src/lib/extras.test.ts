import { describe, expect, it } from "vitest";
import { monthRange } from "./dates";
import { budgetProgress } from "./budget";
import { noSpendStreak } from "./streak";
import { badges, goalMilestones } from "./rewards";
import { buildAlerts, dashboardAlerts } from "./alerts";
import type { AppState, Transaction } from "../types";

let n = 0;
const tx = (date: string, type: "in" | "out", rupees: number, category = "Food & snacks"): Transaction => ({
  id: `x${n}`, date, type, category, amountPaise: rupees * 100, note: "", createdAt: n++,
});
const empty: AppState = { version: 1, transactions: [], goal: null, budgetPaise: null };

describe("monthRange", () => {
  it("handles month lengths and leap years", () => {
    expect(monthRange("2026-12-15")).toEqual({ start: "2026-12-01", end: "2026-12-31" });
    expect(monthRange("2028-02-10").end).toBe("2028-02-29");
    expect(monthRange("2026-02-10").end).toBe("2026-02-28");
  });
});

describe("budget", () => {
  const today = "2026-12-15";
  it("counts only this calendar month's expenses", () => {
    const txs = [tx("2026-11-30", "out", 900), tx("2026-12-01", "out", 300), tx("2026-12-10", "in", 500), tx("2026-12-14", "out", 200)];
    const b = budgetProgress(100000, txs, today);
    expect(b.spentPaise).toBe(50000);
    expect(b.remainingPaise).toBe(50000);
    expect(b.status).toBe("ok");
    expect(b.daysLeft).toBe(17); // 15..31 inclusive
    expect(b.perDayPaise).toBe(2900); // 500/17 = 29.4 -> floor to whole rupee
  });
  it("flags near and over budget without NaN", () => {
    expect(budgetProgress(100000, [tx("2026-12-02", "out", 850)], today).status).toBe("near");
    const over = budgetProgress(100000, [tx("2026-12-02", "out", 1200)], today);
    expect(over.status).toBe("over");
    expect(over.overPaise).toBe(20000);
    expect(over.perDayPaise).toBeNull();
    expect(budgetProgress(100000, [], today).percent).toBe(0);
  });
  it("adds a budget alert that changes with spending", () => {
    const s: AppState = { ...empty, budgetPaise: 100000, transactions: [tx("2026-12-02", "out", 1200)] };
    expect(buildAlerts(s, today).find((a) => a.id === "budget")!.message).toContain("₹200 over");
  });
});

describe("no-spend streak", () => {
  const today = "2026-12-15";
  it("is zero with no data or when spending today", () => {
    expect(noSpendStreak([], today)).toEqual({ current: 0, best: 0 });
    expect(noSpendStreak([tx("2026-12-15", "out", 10)], today).current).toBe(0);
  });
  it("counts days since the last expense, only from the first entry", () => {
    const s = noSpendStreak([tx("2026-12-01", "out", 10), tx("2026-12-12", "out", 10)], today);
    expect(s.current).toBe(3); // 13, 14, 15
    expect(s.best).toBe(10); // 2..11
  });
  it("income does not break a streak and tracking start limits it", () => {
    const s = noSpendStreak([tx("2026-12-13", "in", 500)], today);
    expect(s.current).toBe(3);
  });
});

describe("milestones and badges", () => {
  const today = "2026-12-15";
  const goal = { name: "", targetPaise: 100000, targetDate: "2027-01-15", createdAt: today };
  it("milestones follow goal progress", () => {
    const s: AppState = { ...empty, goal, transactions: [tx("2026-12-15", "in", 600)] };
    expect(goalMilestones(s, today).map((m) => m.reached)).toEqual([true, true, false, false]);
    expect(goalMilestones(empty, today).every((m) => !m.reached)).toBe(true);
  });
  it("badges are earned from data", () => {
    const earned = (s: AppState) => badges(s, today).filter((b) => b.earned).map((b) => b.id);
    expect(earned(empty)).toEqual([]);
    const s: AppState = { ...empty, goal, transactions: [tx("2026-12-01", "in", 1000)] };
    expect(earned(s)).toEqual(["first", "streak3", "streak7", "goal"]);
  });
});

describe("dashboardAlerts", () => {
  it("always keeps goal and category, then most important others, max 3", () => {
    const s: AppState = {
      ...empty,
      budgetPaise: 10000,
      goal: { name: "", targetPaise: 100000, targetDate: "2027-01-15", createdAt: "2026-12-15" },
      transactions: [tx("2026-12-02", "out", 500)],
    };
    const shown = dashboardAlerts(buildAlerts(s, "2026-12-15"));
    expect(shown).toHaveLength(3);
    expect(shown.map((a) => a.id).slice(0, 2)).toEqual(["goal", "category"]);
    expect(shown[2].tone).toBe("warn");
  });
});
