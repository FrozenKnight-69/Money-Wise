import type { Filters } from "../types";
import { ALL_CATEGORIES } from "../lib/categories";
import { btnSecondary, inputCls } from "./ui";

export const NO_FILTERS: Filters = { category: "", from: "", to: "", query: "" };

/** Number of active filters in the collapsible panel (the search box is separate). */
export const activeFilterCount = (f: Filters) => [f.category, f.from, f.to].filter(Boolean).length;

export function FilterPanel({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const badRange = !!filters.from && !!filters.to && filters.from > filters.to;
  const label = "mb-1.5 block text-sm font-semibold text-slate-700";

  return (
    <div id="filter-panel" className="mt-3 space-y-4 rounded-xl bg-slate-50 p-4">
      <div>
        <label htmlFor="f-category" className={label}>
          Category
        </label>
        <select id="f-category" value={filters.category} onChange={(e) => set({ category: e.target.value })} className={inputCls}>
          <option value="">All categories</option>
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="f-from" className={label}>
            From
          </label>
          <input id="f-from" type="date" value={filters.from} onChange={(e) => set({ from: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label htmlFor="f-to" className={label}>
            To
          </label>
          <input id="f-to" type="date" value={filters.to} onChange={(e) => set({ to: e.target.value })} className={inputCls} />
        </div>
      </div>
      {badRange && <p className="text-sm font-medium text-rose-700">"From" is after "To", so nothing can match. Swap the dates.</p>}
      {activeFilterCount(filters) > 0 && (
        <button type="button" onClick={() => onChange({ ...filters, category: "", from: "", to: "" })} className={btnSecondary}>
          Clear filters
        </button>
      )}
    </div>
  );
}
