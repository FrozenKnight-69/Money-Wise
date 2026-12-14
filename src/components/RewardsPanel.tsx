import type { AppState } from "../types";
import { goalProgress } from "../lib/goal";
import { formatINR } from "../lib/money";
import { badges, goalMilestones } from "../lib/rewards";
import { noSpendStreak } from "../lib/streak";
import { totals } from "../lib/stats";
import { Card } from "./ui";

const plural = (n: number) => (n === 1 ? "day" : "days");

function StreakCard({ state, today }: { state: AppState; today: string }) {
  const { current, best } = noSpendStreak(state.transactions, today);
  return (
    <Card title="No-spend streak">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl ${current > 0 ? "bg-orange-100" : "bg-slate-100 grayscale"}`}>
          🔥
        </span>
        <div>
          <p className="text-3xl font-extrabold leading-none text-slate-900">
            {current} <span className="text-lg font-bold">{plural(current)}</span>
          </p>
          <p className="mt-1 text-sm text-slate-600">Best: {best} {plural(best)}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-600">
        {state.transactions.length === 0
          ? "Log your first entry to start counting."
          : current === 0
            ? "You spent today, so the streak restarts tomorrow if you don't spend."
            : "Days in a row with no money out. Counting starts from your first entry."}
      </p>
    </Card>
  );
}

function MilestonesCard({ state, today }: { state: AppState; today: string }) {
  const steps = goalMilestones(state, today);
  const next = steps.find((s) => !s.reached);
  const p = state.goal ? goalProgress(state.goal, totals(state.transactions).balancePaise, today) : null;
  const toNext = state.goal && p && next ? Math.max(0, Math.ceil((state.goal.targetPaise * next.percent) / 100) - p.savedPaise) : 0;

  return (
    <Card title="Savings milestones">
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((s) => (
          <li key={s.percent} className="flex flex-col items-center gap-1.5 text-center">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg font-extrabold ${
                s.reached ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 bg-white text-slate-500"
              }`}
            >
              <span aria-hidden="true">{s.reached ? "✓" : ""}</span>
            </span>
            <span className="text-sm font-bold text-slate-900">{s.percent}%</span>
            <span className="text-xs text-slate-600">{s.reached ? "Reached" : "Locked"}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-slate-600">
        {!state.goal
          ? "Set a savings goal on the Plan tab to unlock milestones."
          : !next
            ? "All milestones reached. You saved your full goal!"
            : `${formatINR(toNext)} more to reach ${next.percent}% of your goal.`}
      </p>
    </Card>
  );
}

function BadgesCard({ state, today }: { state: AppState; today: string }) {
  const list = badges(state, today);
  const count = list.filter((b) => b.earned).length;
  return (
    <Card title="Badges" action={<span className="px-3 text-sm font-medium text-slate-600">{count} of {list.length}</span>}>
      <ul className="grid grid-cols-2 gap-3">
        {list.map((b) => (
          <li key={b.id} className={`rounded-xl border p-3 ${b.earned ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50"}`}>
            <span aria-hidden="true" className={`block text-2xl ${b.earned ? "" : "opacity-40 grayscale"}`}>
              {b.icon}
            </span>
            <p className={`mt-1 text-sm font-bold ${b.earned ? "text-slate-900" : "text-slate-600"}`}>{b.name}</p>
            <p className="text-xs text-slate-600">{b.description}</p>
            <p className={`mt-1.5 text-xs font-bold ${b.earned ? "text-amber-900" : "text-slate-500"}`}>{b.earned ? "✓ Earned" : "Locked"}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RewardsPanel({ state, today }: { state: AppState; today: string }) {
  return (
    <>
      <StreakCard state={state} today={today} />
      <MilestonesCard state={state} today={today} />
      <BadgesCard state={state} today={today} />
    </>
  );
}
