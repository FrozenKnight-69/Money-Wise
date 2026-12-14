import { useState } from "react";
import type { FormEvent } from "react";
import type { Transaction, TxType } from "../types";
import { categoriesFor, iconFor } from "../lib/categories";
import { MIN_DATE, isValidISODate } from "../lib/dates";
import { paiseToInput, parseRupees } from "../lib/money";
import { Card, Field, btnPrimary, btnSecondary, inputCls } from "./ui";

export interface TxInput {
  date: string;
  type: TxType;
  category: string;
  amountPaise: number;
  note: string;
}

interface Props {
  today: string;
  editing: Transaction | null;
  onSubmit: (input: TxInput, id?: string) => void;
  onCancel: () => void;
}

type Errors = Partial<Record<"date" | "category" | "amount", string>>;

export function TransactionForm({ today, editing, onSubmit, onCancel }: Props) {
  const [type, setType] = useState<TxType>(editing?.type ?? "out");
  const [date, setDate] = useState(editing?.date ?? today);
  const [category, setCategory] = useState(editing?.category ?? "");
  const [amount, setAmount] = useState(editing ? paiseToInput(editing.amountPaise) : "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);

  const categories = categoriesFor(type);
  const isIn = type === "in";

  function changeType(next: TxType) {
    setType(next);
    if (!categoriesFor(next).includes(category)) setCategory("");
  }

  function validate(): { errors: Errors; amountPaise: number | null } {
    const e: Errors = {};
    if (!date) e.date = "Choose a date.";
    else if (!isValidISODate(date) || date < MIN_DATE) e.date = "That isn't a valid date.";
    else if (date > today) e.date = "The date can't be in the future.";
    if (!category) e.category = "Pick a category.";
    const amountPaise = parseRupees(amount);
    if (!amount.trim()) e.amount = "Enter an amount.";
    else if (amountPaise === null) e.amount = "Enter a positive amount in rupees, like 50 or 49.50.";
    return { errors: e, amountPaise };
  }

  function handleSubmit(ev: FormEvent) {
    ev.preventDefault();
    const result = validate();
    setErrors(result.errors);
    setSaved(false);
    if (Object.keys(result.errors).length > 0 || result.amountPaise === null) return;
    onSubmit({ date, type, category, amountPaise: result.amountPaise, note: note.trim() }, editing?.id);
    if (!editing) {
      setAmount("");
      setNote("");
      setSaved(true);
    }
  }

  const invalid = (k: keyof Errors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${k === "amount" ? "tx-amount" : k === "date" ? "tx-date" : "category"}-error` : undefined });

  return (
    <Card id="add-entry" title={editing ? "Edit entry" : "New entry"}>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Money in / out */}
        <fieldset>
          <legend className="sr-only">Money in or out</legend>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {(["out", "in"] as const).map((t) => {
              const on = type === t;
              return (
                <label
                  key={t}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-700 ${
                    on ? `bg-white shadow-sm ${t === "in" ? "text-emerald-800" : "text-rose-800"}` : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <input type="radio" name="type" value={t} checked={on} onChange={() => changeType(t)} className="sr-only" />
                  <span aria-hidden="true">{t === "in" ? "+" : "−"}</span>
                  {t === "in" ? "Money in" : "Money out"}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Amount — the one thing everyone has to enter, so it gets the space */}
        <Field label="Amount (₹)" htmlFor="tx-amount" error={errors.amount}>
          <div className="relative">
            <span aria-hidden="true" className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold ${isIn ? "text-emerald-700" : "text-rose-700"}`}>
              ₹
            </span>
            <input
              id="tx-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${inputCls} min-h-16 pl-10 text-3xl font-extrabold tabular-nums`}
              {...invalid("amount")}
            />
          </div>
        </Field>

        {/* Category as tap targets */}
        <fieldset aria-describedby={errors.category ? "category-error" : undefined}>
          <legend className="mb-1.5 text-sm font-semibold text-slate-700">Category</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const on = category === c;
              return (
                <label
                  key={c}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-700 ${
                    on ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"
                  }`}
                >
                  <input type="radio" name="category" value={c} checked={on} onChange={() => setCategory(c)} className="sr-only" />
                  <span aria-hidden="true">{iconFor(c)}</span>
                  {c}
                </label>
              );
            })}
          </div>
          {errors.category && (
            <p id="category-error" className="mt-1.5 text-sm font-medium text-rose-700">
              {errors.category}
            </p>
          )}
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Date" htmlFor="tx-date" error={errors.date}>
            <input id="tx-date" type="date" value={date} max={today} min={MIN_DATE} onChange={(e) => setDate(e.target.value)} className={inputCls} {...invalid("date")} />
          </Field>
          <Field label="Note (optional)" htmlFor="tx-note">
            <input id="tx-note" type="text" maxLength={100} placeholder="e.g. Canteen lunch" value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} />
          </Field>
        </div>

        <div className="space-y-3">
          <button type="submit" className={`${btnPrimary} w-full`}>
            {editing ? "Save changes" : isIn ? "Add money in" : "Add expense"}
          </button>
          {editing && (
            <button type="button" onClick={onCancel} className={`${btnSecondary} w-full`}>
              Cancel
            </button>
          )}
          <p role="status" className="min-h-5 text-center text-sm font-semibold text-emerald-800">
            {saved ? "✓ Entry added" : ""}
          </p>
        </div>
      </form>
    </Card>
  );
}
