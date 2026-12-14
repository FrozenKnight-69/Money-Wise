import { useState } from "react";
import type { FormEvent } from "react";
import type { Goal } from "../types";
import { addDays, diffDays, formatDate } from "../lib/dates";
import { isValidISODate } from "../lib/dates";
import { goalProgress } from "../lib/goal";
import { formatINR, paiseToInput, parseRupees } from "../lib/money";
import { Card, Field, btnLink, btnPrimary, btnSecondary, inputCls } from "./ui";

interface Props {
  goal: Goal | null;
  balancePaise: number;
  today: string;
  onSave: (goal: Goal) => void;
  onClear: () => void;
}

function GoalForm({ goal, today, onSave, onCancel }: { goal: Goal | null; today: string; onSave: (g: Goal) => void; onCancel?: () => void }) {
  const [name, setName] = useState(goal?.name ?? "");
  const [amount, setAmount] = useState(goal ? paiseToInput(goal.targetPaise) : "");
  const [date, setDate] = useState(goal?.targetDate ?? "");
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({});
  const minDate = addDays(today, 1);
  const maxDate = addDays(today, 365 * 10);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const e: typeof errors = {};
    const targetPaise = parseRupees(amount);
    if (!amount.trim()) e.amount = "Enter your target amount.";
    else if (targetPaise === null) e.amount = "Enter a positive amount in rupees, like 2000.";
    if (!date) e.date = "Choose a target date.";
    else if (!isValidISODate(date)) e.date = "That isn't a valid date.";
    else if (date < minDate) e.date = "Pick a date after today.";
    else if (date > maxDate) e.date = "Pick a date within the next 10 years.";
    setErrors(e);
    if (Object.keys(e).length > 0 || targetPaise === null) return;
    onSave({ name: name.trim(), targetPaise, targetDate: date, createdAt: goal?.createdAt ?? today });
  }

  const invalid = (k: "amount" | "date") => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `goal-${k}-error` : undefined });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="What are you saving for? (optional)" htmlFor="goal-name">
        <input id="goal-name" type="text" maxLength={40} placeholder="e.g. New headphones" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Target amount (₹)" htmlFor="goal-amount" error={errors.amount}>
          <input id="goal-amount" type="text" inputMode="decimal" autoComplete="off" placeholder="e.g. 2000" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} {...invalid("amount")} />
        </Field>
        <Field label="Target date" htmlFor="goal-date" error={errors.date}>
          <input id="goal-date" type="date" min={minDate} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} {...invalid("date")} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={btnPrimary}>
          Save goal
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={btnSecondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function GoalCard({ goal, balancePaise, today, onSave, onClear }: Props) {
  const [editing, setEditing] = useState(false);

  if (!goal || editing) {
    return (
      <Card title={goal ? "Edit savings goal" : "Set a savings goal"}>
        {!goal && <p className="mb-4 text-slate-600">Pick an amount and a date. Your balance counts as what you've saved so far.</p>}
        <GoalForm
          goal={goal}
          today={today}
          onSave={(g) => {
            onSave(g);
            setEditing(false);
          }}
          onCancel={goal ? () => setEditing(false) : undefined}
        />
      </Card>
    );
  }

  const p = goalProgress(goal, balancePaise, today);
  const pct = Math.round(p.percent);
  const barColor = p.status === "reached" ? "bg-emerald-600" : p.status === "overdue" ? "bg-amber-600" : "bg-gradient-to-r from-teal-600 to-emerald-600";

  return (
    <Card
      title={goal.name || "Savings goal"}
      action={
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className={`${btnLink} text-teal-800`}>
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Remove this savings goal?")) onClear();
            }}
            className={`${btnLink} text-rose-800`}
          >
            Remove
          </button>
        </div>
      }
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-2xl font-bold text-slate-900">{pct}%</p>
        <p className="text-sm text-slate-600">
          {formatINR(p.savedPaise)} of {formatINR(goal.targetPaise)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Progress towards savings goal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct}% saved`}
        className="mt-2 h-5 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full rounded-full transition-[width] duration-300 ${barColor}`} style={{ width: `${p.percent}%` }} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-slate-600">Still needed</dt>
          <dd className="font-semibold text-slate-900">{formatINR(p.remainingPaise)}</dd>
        </div>
        <div>
          <dt className="text-slate-600">Target date</dt>
          <dd className="font-semibold text-slate-900">{formatDate(goal.targetDate)}</dd>
        </div>
        <div>
          <dt className="text-slate-600">Days left</dt>
          <dd className="font-semibold text-slate-900">{p.daysLeft > 0 ? p.daysLeft : 0}</dd>
        </div>
        <div>
          <dt className="text-slate-600">Save per day</dt>
          <dd className="font-semibold text-slate-900">{p.perDayPaise !== null ? formatINR(p.perDayPaise) : "—"}</dd>
        </div>
      </dl>

      {p.status === "reached" && <p className="mt-3 text-sm font-medium text-emerald-800">Goal reached — you've saved the full amount.</p>}
      {p.status === "overdue" && (
        <p className="mt-3 text-sm font-medium text-amber-900">
          The target date was {Math.abs(diffDays(today, goal.targetDate))} day(s) ago. Edit the goal to choose a new date.
        </p>
      )}
    </Card>
  );
}

/** Compact goal progress for the dashboard. */
export function GoalSummary({ goal, balancePaise, today, onManage }: { goal: Goal | null; balancePaise: number; today: string; onManage: () => void }) {
  if (!goal) {
    return (
      <Card title="Savings goal">
        <p className="mb-3 text-slate-600">No goal yet. Set an amount and a date to track your progress.</p>
        <button type="button" onClick={onManage} className={btnSecondary}>
          Set a goal
        </button>
      </Card>
    );
  }
  const p = goalProgress(goal, balancePaise, today);
  const pct = Math.round(p.percent);
  const barColor = p.status === "reached" ? "bg-emerald-600" : p.status === "overdue" ? "bg-amber-600" : "bg-gradient-to-r from-teal-600 to-emerald-600";
  return (
    <Card title={goal.name || "Savings goal"} action={<button type="button" onClick={onManage} className={`${btnLink} text-teal-800`}>Details</button>}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-2xl font-bold text-slate-900">{pct}%</p>
        <p className="text-sm text-slate-600">{formatINR(p.savedPaise)} of {formatINR(goal.targetPaise)}</p>
      </div>
      <div role="progressbar" aria-label="Progress towards savings goal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${pct}% saved`} className="mt-2 h-5 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full transition-[width] duration-300 ${barColor}`} style={{ width: `${p.percent}%` }} />
      </div>
      <p className="mt-2 text-sm text-slate-600">
        {p.status === "reached" ? "Goal reached." : p.status === "overdue" ? "Target date has passed." : `${p.daysLeft} day${p.daysLeft === 1 ? "" : "s"} left`}
      </p>
    </Card>
  );
}
