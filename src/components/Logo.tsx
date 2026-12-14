import { useId } from "react";

/**
 * MoneyWise logo: a rupee sign with a small "growth" arrow.
 * tone="brand" = teal tile with white mark (favicon style); tone="light" = white tile with teal mark.
 */
export function Logo({ size = 40, tone = "brand" }: { size?: number; tone?: "brand" | "light" }) {
  const uid = useId();
  const bg = `${uid}-bg`;
  const fg = `${uid}-fg`;
  const light = tone === "light";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="MoneyWise logo" className="shrink-0">
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f766e" />
          <stop offset="1" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id={fg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f766e" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={light ? "#ffffff" : `url(#${bg})`} />
      <g transform="translate(1 -1)" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke={light ? `url(#${fg})` : "#ffffff"}>
        <path d="M14 17h14M14 22.5h14M14 17h5.5a4.75 4.75 0 0 1 0 9.5H14l9.5 9.5" />
      </g>
      <path d="M32 15l4.5-4.5M36.5 10.5H32.4M36.5 10.5v4.1" fill="none" stroke={light ? "#f59e0b" : "#fde68a"} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
