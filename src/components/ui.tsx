import type { ReactNode } from "react";

export const inputCls =
  "w-full min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 " +
  "focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30 aria-[invalid=true]:border-rose-600";

export const btnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2 font-bold text-white shadow-sm shadow-teal-900/20 " +
  "hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50";

export const btnSecondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-800 " +
  "hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

/** Small text-style button used in card headers and rows. */
export const btnLink =
  "inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:underline underline-offset-2 " +
  "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-teal-700";

export function Card({ title, children, className = "", id, action }: { title?: string; children: ReactNode; className?: string; id?: string; action?: ReactNode }) {
  return (
    <section
      id={id}
      className={`rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_24px_-14px_rgba(15,23,42,0.18)] ${className}`}
    >
      {(title || action) && (
        <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
          {title && <h2 className="text-lg font-extrabold tracking-tight text-slate-900">{title}</h2>}
          {/* negative margin cancels the buttons' inner padding so their text lines up with the card edge */}
          {action && <div className="-mr-3">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-sm font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
