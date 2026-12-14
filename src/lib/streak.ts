import type { Transaction } from "../types";
import { addDays } from "./dates";

export interface Streak {
  /** Consecutive no-spend days ending today */
  current: number;
  best: number;
}

/**
 * A no-spend day is a day with no money out. Counting starts at the user's first entry,
 * so days before they began tracking never inflate the streak.
 */
export function noSpendStreak(txs: Transaction[], today: string): Streak {
  const dated = txs.filter((t) => t.date <= today);
  if (dated.length === 0) return { current: 0, best: 0 };
  const start = dated.reduce((m, t) => (t.date < m ? t.date : m), dated[0].date);
  const spendDays = new Set(dated.filter((t) => t.type === "out").map((t) => t.date));
  let run = 0;
  let best = 0;
  for (let d = start; d <= today; d = addDays(d, 1)) {
    run = spendDays.has(d) ? 0 : run + 1;
    if (run > best) best = run;
  }
  return { current: run, best };
}
