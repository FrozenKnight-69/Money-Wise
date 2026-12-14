/**
 * Money helpers. All amounts are integer paise internally; rupees only appear at the UI edge.
 */

const MAX_PAISE = 100_000_000_00; // ₹10 crore — a sanity cap for typos

/** Parse a user-typed rupee amount ("120", "99.5", "1,200.75") into paise. Returns null if invalid or not positive. */
export function parseRupees(input: string): number | null {
  const cleaned = input.trim().replace(/^₹\s*/, "").replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  const paise = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  if (!Number.isSafeInteger(paise) || paise <= 0 || paise > MAX_PAISE) return null;
  return paise;
}

/** Format paise as ₹ with Indian digit grouping. Whole rupees drop the decimals. */
export function formatINR(paise: number): string {
  const negative = paise < 0;
  const abs = Math.abs(paise);
  const hasPaise = abs % 100 !== 0;
  const text = (abs / 100).toLocaleString("en-IN", {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${negative ? "−" : ""}₹${text}`;
}

/** Paise → plain rupee string for editing in an input ("120" or "99.50"). */
export function paiseToInput(paise: number): string {
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}
