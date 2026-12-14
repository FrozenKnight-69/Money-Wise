import { useState } from "react";
import type { Filters, Transaction } from "../types";
import { colorFor, iconFor } from "../lib/categories";
import { dayLabel, formatDate } from "../lib/dates";
import { formatINR } from "../lib/money";
import { Card, btnLink, inputCls } from "./ui";
import { FilterPanel, NO_FILTERS, activeFilterCount } from "./FilterBar";

interface Props {
  visible: Transaction[];
  totalCount: number;
  today: string;
  filters: Filters;
  onFilters: (f: Filters) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

function groupByDate(txs: Transaction[]): [string, Transaction[]][] {
  const groups: [string, Transaction[]][] = [];
  for (const t of txs) {
    const last = groups[groups.length - 1];
    if (last && last[0] === t.date) last[1].push(t);
    else groups.push([t.date, [t]]);
  }
  return groups;
}

export function TransactionList({ visible, totalCount, today, filters, onFilters, onEdit, onDelete }: Props) {
  const [showFilters, setShowFilters] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const activeCount = activeFilterCount(filters);
  const filtering = activeCount > 0 || filters.query.trim() !== "";

  return (
    <Card title="History" id="history" action={totalCount > 0 ? <span className="px-3 text-sm font-medium text-slate-600">{totalCount} {totalCount === 1 ? "entry" : "entries"}</span> : undefined}>
      {totalCount > 0 && (
        <div className="mb-4">
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor="f-query" className="sr-only">
                Search notes and categories
              </label>
              <input id="f-query" type="search" placeholder="Search" value={filters.query} onChange={(e) => onFilters({ ...filters, query: e.target.value })} className={inputCls} />
            </div>
            <button
              type="button"
              aria-expanded={showFilters}
              aria-controls="filter-panel"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                showFilters || activeCount > 0 ? "border-teal-700 bg-teal-50 text-teal-900" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              Filters
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-700 px-1 text-xs font-bold text-white">
                  <span className="sr-only">active: </span>
                  {activeCount}
                </span>
              )}
            </button>
          </div>
          {showFilters && <FilterPanel filters={filters} onChange={onFilters} />}
        </div>
      )}

      {totalCount === 0 ? (
        <p className="py-8 text-center text-slate-600">Nothing here yet. Use the Add tab to log your first entry.</p>
      ) : visible.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-slate-600">No entries match.</p>
          {filtering && (
            <button type="button" onClick={() => onFilters(NO_FILTERS)} className={`${btnLink} mt-1 text-teal-800`}>
              Clear search and filters
            </button>
          )}
        </div>
      ) : (
        <>
          {filtering && (
            <p className="mb-2 text-sm text-slate-600" aria-live="polite">
              Showing {visible.length} of {totalCount}
            </p>
          )}
          <div className="space-y-5">
            {groupByDate(visible).map(([date, items]) => (
              <section key={date} aria-label={dayLabel(date, today)}>
                <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{dayLabel(date, today)}</h3>
                <ul className="divide-y divide-slate-100">
                  {items.map((t) => {
                    const open = openId === t.id;
                    const isIn = t.type === "in";
                    const color = isIn ? "#15803d" : colorFor(t.category);
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-controls={`actions-${t.id}`}
                          onClick={() => setOpenId(open ? null : t.id)}
                          className="flex min-h-16 w-full items-center gap-3 rounded-lg py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-teal-700"
                        >
                          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl" style={{ background: color + "22" }}>
                            {iconFor(t.category)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-slate-900">{t.category}</span>
                            {t.note && <span className="block truncate text-sm text-slate-600">{t.note}</span>}
                          </span>
                          <span className={`shrink-0 font-extrabold tabular-nums ${isIn ? "text-emerald-800" : "text-slate-900"}`}>
                            <span className="sr-only">{isIn ? "Money in " : "Money out "}</span>
                            {isIn ? "+" : "−"}
                            {formatINR(t.amountPaise)}
                          </span>
                        </button>
                        {open && (
                          <div id={`actions-${t.id}`} className="mb-2 ml-14 flex gap-2">
                            <button type="button" onClick={() => onEdit(t)} className="min-h-11 flex-1 rounded-lg border border-slate-300 text-sm font-semibold text-teal-900 hover:bg-teal-50" aria-label={`Edit ${t.category} entry from ${formatDate(t.date)}`}>
                              Edit
                            </button>
                            <button type="button" onClick={() => onDelete(t)} className="min-h-11 flex-1 rounded-lg border border-rose-200 text-sm font-semibold text-rose-800 hover:bg-rose-50" aria-label={`Delete ${t.category} entry from ${formatDate(t.date)}`}>
                              Delete
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
