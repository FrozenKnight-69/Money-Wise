import type { Totals } from "../lib/stats";
import { formatINR } from "../lib/money";

function Chip({ label, value, arrow }: { label: string; value: string; arrow: string }) {
  return (
    <div className="rounded-2xl bg-white/15 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-teal-50 sm:text-sm">
        <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-xs">
          {arrow}
        </span>
        {label}
      </p>
      <p className="mt-1 text-lg font-bold sm:text-xl">{value}</p>
    </div>
  );
}

export function SummaryCards({ totals }: { totals: Totals }) {
  const negative = totals.balancePaise < 0;
  return (
    <section aria-label="Totals" className="rounded-3xl bg-gradient-to-br from-teal-800 to-emerald-700 p-5 text-white shadow-lg shadow-teal-900/20">
      <p className="text-sm font-medium text-teal-50">Current balance</p>
      <p className={`mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl ${negative ? "text-amber-200" : ""}`}>{formatINR(totals.balancePaise)}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Chip label="Received" value={formatINR(totals.inPaise)} arrow="↓" />
        <Chip label="Spent" value={formatINR(totals.outPaise)} arrow="↑" />
      </div>
    </section>
  );
}
