import type { AlertTone, SmartAlert } from "../types";
import { Card } from "./ui";

const STYLE: Record<AlertTone, { box: string; icon: string; label: string }> = {
  good: { box: "border-emerald-200 bg-emerald-50 text-emerald-950", icon: "✓", label: "Good news" },
  warn: { box: "border-amber-300 bg-amber-50 text-amber-950", icon: "!", label: "Heads up" },
  info: { box: "border-sky-200 bg-sky-50 text-sky-950", icon: "i", label: "Tip" },
};

export function AlertsPanel({ alerts }: { alerts: SmartAlert[] }) {
  return (
    <Card title="Smart alerts">
      <ul className="space-y-2" aria-live="polite">
        {alerts.map((a) => {
          const s = STYLE[a.tone];
          return (
            <li key={a.id} className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${s.box}`}>
              <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                {s.icon}
              </span>
              <span className="sr-only">{s.label}: </span>
              <span>{a.message}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
