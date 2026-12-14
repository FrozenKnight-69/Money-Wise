import { useState } from "react";
import type { FormEvent } from "react";
import type { Transaction } from "../types";
import { budgetProgress } from "../lib/budget";
import { formatINR, paiseToInput, parseRupees } from "../lib/money";
import { Card, Field, btnLink, btnPrimary, btnSecondary, inputCls } from "./ui";

interface Props {
  budgetPaise: number | null;
  transactions: Transaction[];
  today: string;
  onSave: (paise: number) => void;
  onClear: () => void;
}

function BudgetForm({ budgetPaise, onSave, onCancel }: { budgetPaise: number | null; onSave: (p: number) => void; onCancel?: () => void }) {
  const [amount, setAmount] = useState(budgetPaise ? paiseToInput(budgetPaise) : "");
  const [error, setError] = useState("");

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const paise = parseRupees(amount);
    if (!amount.trim()) return setError("Enter a budget amount.");
    if (paise === null) return setError("Enter a positive amount in rupees, like 1500.");
    setError("");
    onSave(paise);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Spend at most (₹) each month" htmlFor="budget-amount" error={error}>
        <input
          id="budget-amount"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="e.g. 1500"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={inputCls}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "budget-amount-error" : undefined}
        />
      </Field>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={btnPrimary}>
          Save budget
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

export function BudgetCard({ budgetPaise, transactions, today, onSave, onClear }: Props) {
  const [editing, setEditing] = useState(false);

  if (!budgetPaise || editing) {
    return (
      <Card title={budgetPaise ? "Edit monthly budget" : "Monthly budget"}>
        {!budgetPaise && <p className="mb-4 text-slate-600">Set a limit for what you spend in a calendar month. We'll warn you as you get close.</p>}
        <BudgetForm
          budgetPaise={budgetPaise}
          onSave={(p) => {
            onSave(p);
            setEditing(false);
          }}
          onCancel={budgetPaise ? () => setEditing(false) : undefined}
        />
      </Card>
    );
  }

  const b = budgetProgress(budgetPaise, transactions, today);
  const month = new Date(`${today.slice(0, 7)}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long" });
  const bar = b.status === "over" ? "bg-rose-600" : b.status === "near" ? "bg-amber-500" : "bg-gradient-to-r from-teal-600 to-emerald-600";
  const label = b.status === "over" ? "Over budget" : b.status === "near" ? "Close to the limit" : "On track";
  const pct = Math.min(100, Math.round(b.percent));

  return (
    <Card
      title="Monthly budget"
      action={
        <div className="flex">
          <button type="button" onClick={() => setEditing(true)} className={`${btnLink} text-teal-800`}>
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Remove your monthly budget?")) onClear();
            }}
            className={`${btnLink} text-rose-800`}
          >
            Remove
          </button>
        </div>
      }
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-2xl font-extrabold text-slate-900">{b.status === "over" ? `${formatINR(b.overPaise)} over` : `${formatINR(b.remainingPaise)} left`}</p>
        <p className={`text-sm font-bold ${b.status === "over" ? "text-rose-800" : b.status === "near" ? "text-amber-800" : "text-emerald-800"}`}>{label}</p>
      </div>
      <div
        role="progressbar"
        aria-label={`${month} budget used`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${Math.round(b.percent)}% of budget used`}
        className="mt-2 h-5 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full rounded-full transition-[width] duration-300 ${bar}`} style={{ width: `${Math.min(100, b.percent)}%` }} />
      </div>
      <p className="mt-2 text-sm text-slate-600">
        {formatINR(b.spentPaise)} of {formatINR(budgetPaise)} spent in {month}
      </p>
      {b.perDayPaise !== null && (
        <p className="mt-1 text-sm text-slate-600">
          About <span className="font-semibold text-slate-900">{formatINR(b.perDayPaise)}</span> a day for the next {b.daysLeft} {b.daysLeft === 1 ? "day" : "days"}.
        </p>
      )}
    </Card>
  );
}
