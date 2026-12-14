/**
 * Dates are plain "YYYY-MM-DD" strings in the user's local calendar.
 * Arithmetic goes through UTC so daylight-saving shifts can never change a day count.
 */

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const todayISO = (now: Date = new Date()): string => toISODate(now);

function toUTC(iso: string): number {
  const [, y, m, d] = ISO.exec(iso)!;
  return Date.UTC(Number(y), Number(m) - 1, Number(d));
}

/** True only for real calendar dates (rejects 2025-02-30, 2025-13-01, "", etc.). */
export function isValidISODate(s: string): boolean {
  const match = ISO.exec(s);
  if (!match) return false;
  const [, y, m, d] = match;
  const dt = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return dt.getUTCFullYear() === Number(y) && dt.getUTCMonth() === Number(m) - 1 && dt.getUTCDate() === Number(d);
}

export function addDays(iso: string, n: number): string {
  return new Date(toUTC(iso) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Whole days from a to b (positive when b is after a). */
export function diffDays(a: string, b: string): number {
  return Math.round((toUTC(b) - toUTC(a)) / 86_400_000);
}

/** "This week" = the last 7 days including today (today + the 6 days before). */
export const WEEK_DAYS = 7;
export function lastWeekRange(today: string): { start: string; end: string } {
  return { start: addDays(today, -(WEEK_DAYS - 1)), end: today };
}
export function previousWeekRange(today: string): { start: string; end: string } {
  return { start: addDays(today, -(2 * WEEK_DAYS - 1)), end: addDays(today, -WEEK_DAYS) };
}
export function isInRange(date: string, range: { start: string; end: string }): boolean {
  return date >= range.start && date <= range.end; // ISO strings sort chronologically
}

export function formatDate(iso: string): string {
  const [, y, m, d] = ISO.exec(iso)!;
  return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** First and last day of the calendar month containing `today`. */
export function monthRange(today: string): { start: string; end: string } {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7));
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { start: `${today.slice(0, 7)}-01`, end: `${today.slice(0, 7)}-${String(last).padStart(2, "0")}` };
}

export const MIN_DATE = "2000-01-01";

/** "Today", "Yesterday", otherwise e.g. "Sat, 6 Dec" (year added when it isn't this year). */
export function dayLabel(iso: string, today: string): string {
  const gap = diffDays(iso, today);
  if (gap === 0) return "Today";
  if (gap === 1) return "Yesterday";
  const [, y, m, d] = ISO.exec(iso)!;
  const sameYear = iso.slice(0, 4) === today.slice(0, 4);
  return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}
