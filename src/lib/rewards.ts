import type { AppState } from "../types";
import { goalProgress } from "./goal";
import { noSpendStreak } from "./streak";
import { totals } from "./stats";

export const MILESTONES = [25, 50, 75, 100] as const;

export interface Milestone {
  percent: number;
  reached: boolean;
}

/** Goal milestones. All unreached when no goal is set. */
export function goalMilestones(state: AppState, today: string): Milestone[] {
  const pct = state.goal ? goalProgress(state.goal, totals(state.transactions).balancePaise, today).percent : 0;
  return MILESTONES.map((m) => ({ percent: m, reached: !!state.goal && pct >= m }));
}

export interface Badge {
  id: string;
  icon: string;
  name: string;
  description: string;
  earned: boolean;
}

/** Badges are worked out from the current data each time, never stored. */
export function badges(state: AppState, today: string): Badge[] {
  const { transactions } = state;
  const { best } = noSpendStreak(transactions, today);
  const days = new Set(transactions.map((t) => t.date)).size;
  const goalReached = !!state.goal && goalMilestones(state, today).every((m) => m.reached);
  return [
    { id: "first", icon: "🌱", name: "First step", description: "Log your first entry", earned: transactions.length > 0 },
    { id: "regular", icon: "📅", name: "Regular", description: "Log entries on 7 different days", earned: days >= 7 },
    { id: "streak3", icon: "🔥", name: "3-day streak", description: "Go 3 days in a row without spending", earned: best >= 3 },
    { id: "streak7", icon: "🏅", name: "7-day streak", description: "Go 7 days in a row without spending", earned: best >= 7 },
    { id: "goal", icon: "🏆", name: "Goal reached", description: "Save your full goal amount", earned: goalReached },
  ];
}
