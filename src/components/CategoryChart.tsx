import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { CategoryShare } from "../lib/stats";
import { colorFor } from "../lib/categories";
import { formatINR } from "../lib/money";
import { Card } from "./ui";

export function CategoryChart({ data }: { data: CategoryShare[] }) {
  return (
    <Card title="Spending by category">
      {data.length === 0 ? (
        <p className="py-6 text-center text-slate-600">Add an expense to see where your money goes.</p>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-52 w-full sm:w-1/2" role="img" aria-label={`Donut chart of spending by category. ${data.map((d) => `${d.category} ${Math.round(d.percent)}%`).join(", ")}.`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="paise" nameKey="category" innerRadius="55%" outerRadius="90%" paddingAngle={2} stroke="#fff" isAnimationActive={false}>
                  {data.map((d) => (
                    <Cell key={d.category} fill={colorFor(d.category)} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatINR(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs font-medium text-slate-600">Total spent</span>
              <span className="text-lg font-extrabold text-slate-900">{formatINR(data.reduce((s, d) => s + d.paise, 0))}</span>
            </div>
          </div>
          <ul className="w-full space-y-2 sm:w-1/2">
            {data.map((d) => (
              <li key={d.category} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ background: colorFor(d.category) }} />
                  {d.category}
                </span>
                <span className="font-medium text-slate-900">
                  {formatINR(d.paise)} <span className="text-slate-600">({Math.round(d.percent)}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
