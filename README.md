# MoneyWise — Pocket Money and Savings Tracker

<p align="center">
  <img src="./public/favicon.svg" alt="Logo" width="128" height="128">
</p>


A browser based tracker for students to log pocket money received and money spent, see where it goes, and save towards a goal by a target date.
<p align="center">
  <img src="./public/dashboard.png" alt="Image loading..." width="600" height="600">
</p>

- No login or sign up. Open the link and use it.
- All data is saved in your browser (`localStorage`). Nothing is sent to a server. 
- Works on phones and laptops.
- Uses sample/fictional data only. Use "Load sample data" in the footer to try it.

## Features

1. **Add an entry**: date, money in/out, category, amount (₹) and an optional note. Blank fields, zero/negative amounts, impossible dates and future dates are rejected.
<p align="center">
  <img src="./public/money-entry.png" alt="Image loading..." width="600" height="600">
</p>

2. **Saved history**: newest first, kept after refresh.
<p align="center">
  <img src="./public/history.png" alt="Image loading..." width="600" height="600">
</p>

3. **Edit and delete**: totals, chart, goal progress and alerts update immediately.|

4. **Filter and search**: by category, date range and text.
5. **Goal and dashboard**: received, spent, balance, spent in the last 7 days, a category donut chart, and a goal progress bar.
<p align="center">
  <img src="./public/goals.png" alt="Image loading..." width="600" height="600">
</p>

6. **Smart alerts**: daily amount needed to reach the goal, biggest spending category share, inactivity, week-on-week spending change, overspending.
7. **Monthly spending budget:** set a limit; see what's left, a safe daily amount, and get a warning at 80% and when over.
8. **No-spend streak:** consecutive days with no money out, counted from your first entry, plus your best streak.
9. **Savings milestones and badges:** 25/50/75/100% of your goal, plus a few badges (first entry, 7 logged days, 3- and 7-day streaks, goal reached).
<p align="center">
  <img src="./public/rewards.png" alt="Image loading..." >
</p>


### Note: "This week" means the last 7 days including today.

## Tools used

**AI tools :**
- Claude Code (Anthropic) — used to plan, write and test the app.

**Libraries and build tools**
- React and React DOM — UI
- TypeScript — type safety
- Vite and @vitejs/plugin-react — build tooling
- Tailwind CSS (@tailwindcss/vite) — styling
- Recharts — category chart
- @fontsource-variable/plus-jakarta-sans — Plus Jakarta Sans typeface, bundled with the app (no external font request)
- Logo, icons and favicon: hand-drawn inline SVG; category icons are standard emoji
- Vitest — unit tests
- puppeteer-core (local testing only, not part of the app) — browser smoke tests


## Notes

- Amounts are stored as integer paise and dates as `YYYY-MM-DD` strings to avoid rounding and timezone bugs.
- Data lives under the `moneywise:v1` key in `localStorage`; corrupt or blocked storage falls back to an empty state.
- No secrets or API keys are used anywhere.
- WARNING: DO not delete your browser data or clear the cache as it deletes the data stored in the browser and you may lose your spending/expense data.
