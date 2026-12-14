import { describe, expect, it } from "vitest";
import { addDays, dayLabel, diffDays, isInRange, isValidISODate, lastWeekRange, previousWeekRange } from "./dates";
import { formatINR, parseRupees } from "./money";
import { applyFilters, expensesByCategory, sortNewestFirst, sumInRange, totals } from "./stats";
import { goalProgress } from "./goal";
import { buildAlerts } from "./alerts";
import type { AppState, Transaction } from "../types";

let n = 0;
const tx = (date: string, type: "in" | "out", category: string, rupees: number, note = ""): Transaction => ({
  id: `t${n}`,
  date,
  type,
  category,
  amountPaise: rupees * 100,
  note,
  createdAt: n++,
});

describe("dates", () => {
  it("validates real calendar dates only", () => {
    expect(isValidISODate("2026-02-28")).toBe(true);
    expect(isValidISODate("2026-02-30")).toBe(false);
    expect(isValidISODate("2026-13-01")).toBe(false);
    expect(isValidISODate("")).toBe(false);
    expect(isValidISODate("12/03/2026")).toBe(false);
  });
  it("adds days across month/year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(diffDays("2026-12-13", "2027-01-02")).toBe(20);
  });
  it('"this week" is the last 7 days including today', () => {
    const r = lastWeekRange("2026-12-13");
    expect(r).toEqual({ start: "2026-12-07", end: "2026-12-13" });
    expect(isInRange("2026-12-07", r)).toBe(true);
    expect(isInRange("2026-12-06", r)).toBe(false);
    expect(isInRange("2026-12-13", r)).toBe(true);
    expect(isInRange("2026-12-14", r)).toBe(false);
    expect(previousWeekRange("2026-12-13")).toEqual({ start: "2026-11-30", end: "2026-12-06" });
  });
});

describe("dayLabel", () => {
  it("labels today, yesterday and older days", () => {
    expect(dayLabel("2026-12-13", "2026-12-13")).toBe("Today");
    expect(dayLabel("2026-12-12", "2026-12-13")).toBe("Yesterday");
    expect(dayLabel("2026-12-06", "2026-12-13")).toContain("6 Dec");
    expect(dayLabel("2025-12-06", "2026-12-13")).toContain("2025");
  });
});

describe("money", () => {
  it("parses valid rupee amounts to paise", () => {
    expect(parseRupees("50")).toBe(5000);
    expect(parseRupees("49.5")).toBe(4950);
    expect(parseRupees("₹1,200.75")).toBe(120075);
  });
  it("rejects blank, zero, negative and junk", () => {
    for (const bad of ["", "  ", "0", "0.00", "-5", "abc", "1e3", "12.345", "5.", ".5"]) expect(parseRupees(bad)).toBeNull();
  });
  it("formats with Indian grouping", () => {
    expect(formatINR(123456700)).toBe("₹12,34,567");
    expect(formatINR(4950)).toBe("₹49.50");
    expect(formatINR(-5000)).toBe("−₹50");
  });
});

describe("stats", () => {
  const txs = [tx("2026-12-01", "in", "Pocket money", 1000), tx("2026-12-02", "out", "Food & snacks", 450), tx("2026-12-03", "out", "Travel", 550)];
  it("totals and balance", () => {
    expect(totals(txs)).toEqual({ inPaise: 100000, outPaise: 100000, balancePaise: 0 });
  });
  it("category share is of expenses only", () => {
    const c = expensesByCategory(txs);
    expect(c[0].category).toBe("Travel");
    expect(c[0].percent).toBeCloseTo(55);
    expect(c[1].percent).toBeCloseTo(45);
  });
  it("sorts newest first, same-day by insertion", () => {
    const a = tx("2026-12-05", "out", "Books", 1);
    const b = tx("2026-12-05", "out", "Books", 2);
    const c = tx("2026-12-06", "out", "Books", 3);
    expect(sortNewestFirst([a, b, c]).map((t) => t.id)).toEqual([c.id, b.id, a.id]);
  });
  it("filters by category, date range and search", () => {
    const none = { category: "", from: "", to: "", query: "" };
    expect(applyFilters(txs, { ...none, category: "Travel" })).toHaveLength(1);
    expect(applyFilters(txs, { ...none, from: "2026-12-02", to: "2026-12-02" })).toHaveLength(1);
    expect(applyFilters(txs, { ...none, query: "FOOD" })).toHaveLength(1);
    expect(applyFilters(txs, { ...none, from: "2026-12-04" })).toHaveLength(0);
  });
  it("sums spending in a range", () => {
    expect(sumInRange(txs, "out", { start: "2026-12-02", end: "2026-12-03" })).toBe(100000);
  });
});

describe("goal", () => {
  const goal = { name: "", targetPaise: 200000, targetDate: "2026-01-21", createdAt: "2026-01-01" };
  it("computes remaining and per-day amount, rounded up", () => {
    const g = goalProgress(goal, 90000, "2026-01-01"); // need ₹1100 over 20 days = ₹55/day
    expect(g.status).toBe("active");
    expect(g.daysLeft).toBe(20);
    expect(g.remainingPaise).toBe(110000);
    expect(g.perDayPaise).toBe(5500);
    expect(g.percent).toBeCloseTo(45);
  });
  it("handles reached, overdue and negative balance without NaN", () => {
    expect(goalProgress(goal, 250000, "2026-01-01").status).toBe("reached");
    expect(goalProgress(goal, 250000, "2026-01-01").percent).toBe(100);
    expect(goalProgress(goal, 0, "2026-02-01").status).toBe("overdue");
    const neg = goalProgress(goal, -5000, "2026-01-01");
    expect(neg.savedPaise).toBe(0);
    expect(neg.percent).toBe(0);
    expect(Number.isFinite(neg.perDayPaise!)).toBe(true);
  });
  it("treats the target day itself as overdue if not reached (no divide by zero)", () => {
    expect(goalProgress(goal, 0, "2026-01-21").status).toBe("overdue");
  });
});

describe("alerts", () => {
  const today = "2026-01-01";
  const base: AppState = { version: 1, transactions: [], goal: null, budgetPaise: null };
  it("daily-savings alert uses the amount still needed and days remaining", () => {
    const state: AppState = {
      ...base,
      transactions: [tx("2026-01-01", "in", "Pocket money", 900)],
      goal: { name: "", targetPaise: 200000, targetDate: "2026-01-21", createdAt: today },
    };
    expect(buildAlerts(state, today).some((a) => a.message === "Save ₹55 a day to reach your goal in 20 days.")).toBe(true);
  });
  it("category-share alert reflects recorded expenses and updates", () => {
    const state: AppState = { ...base, transactions: [tx("2026-01-01", "out", "Food & snacks", 45), tx("2026-01-01", "out", "Travel", 55)] };
    expect(buildAlerts(state, today).find((a) => a.id === "category")!.message).toBe("Travel is 55% of your spending.");
    const more: AppState = { ...state, transactions: [...state.transactions, tx("2026-01-01", "out", "Food & snacks", 100)] };
    expect(buildAlerts(more, today).find((a) => a.id === "category")!.message).toBe("Food & snacks are 73% of your spending.");
  });
  it("flags inactivity after 3+ days, not before", () => {
    const old: AppState = { ...base, transactions: [tx("2025-12-28", "out", "Books", 10)] };
    expect(buildAlerts(old, today).find((a) => a.id === "inactive")!.message).toContain("4 days");
    const recent: AppState = { ...base, transactions: [tx("2025-12-30", "out", "Books", 10)] };
    expect(buildAlerts(recent, today).some((a) => a.id === "inactive")).toBe(false);
  });
  it("works with no data", () => {
    expect(() => buildAlerts(base, today)).not.toThrow();
  });
});
