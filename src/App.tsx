import { useEffect, useMemo, useReducer, useState } from "react";
import type { ReactNode } from "react";
import type { Filters, Transaction } from "./types";
import { reducer } from "./store/reducer";
import { loadState, saveState } from "./store/storage";
import { buildSampleState } from "./store/sample";
import { todayISO } from "./lib/dates";
import { buildAlerts, dashboardAlerts } from "./lib/alerts";
import { applyFilters, expensesByCategory, sortNewestFirst, totals } from "./lib/stats";
import { SummaryCards } from "./components/SummaryCards";
import { AlertsPanel } from "./components/AlertsPanel";
import { GoalCard, GoalSummary } from "./components/GoalCard";
import { CategoryChart } from "./components/CategoryChart";
import { TransactionForm } from "./components/TransactionForm";
import type { TxInput } from "./components/TransactionForm";
import { TransactionList } from "./components/TransactionList";
import { NO_FILTERS } from "./components/FilterBar";
import { Logo } from "./components/Logo";
import { BudgetCard } from "./components/BudgetCard";
import { RewardsPanel } from "./components/RewardsPanel";
import { Tabs, panelId, tabId } from "./components/Tabs";
import type { TabId } from "./components/Tabs";
import { Card, btnPrimary, btnSecondary } from "./components/ui";

/** Today's date, refreshed when the tab regains focus (so a tab left open overnight stays correct). */
function useToday() {
  const [today, setToday] = useState(() => todayISO());
  useEffect(() => {
    const refresh = () => setToday(todayISO());
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return today;
}

function Panel({ id, active, children }: { id: TabId; active: TabId; children: ReactNode }) {
  if (id !== active) return null;
  return (
    <div role="tabpanel" id={panelId(id)} aria-labelledby={tabId(id)} className="space-y-4">
      {children}
    </div>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [tab, setTab] = useState<TabId>("dashboard");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [storageOk, setStorageOk] = useState(true);
  const today = useToday();

  useEffect(() => {
    setStorageOk(saveState(state));
  }, [state]);

  const t = useMemo(() => totals(state.transactions), [state.transactions]);
  const byCategory = useMemo(() => expensesByCategory(state.transactions), [state.transactions]);
  const alerts = useMemo(() => buildAlerts(state, today), [state, today]);
  const visible = useMemo(() => sortNewestFirst(applyFilters(state.transactions, filters)), [state.transactions, filters]);
  const isEmpty = state.transactions.length === 0;

  function go(next: TabId) {
    if (next !== "add") setEditing(null);
    setTab(next);
    window.scrollTo({ top: 0 });
  }

  function submitTx(input: TxInput, id?: string) {
    if (id) {
      const existing = state.transactions.find((x) => x.id === id);
      if (!existing) return;
      dispatch({ type: "update", tx: { ...existing, ...input } });
      setEditing(null);
      go("history");
    } else {
      dispatch({ type: "add", tx: { ...input, id: crypto.randomUUID(), createdAt: Date.now() } });
    }
  }

  function startEdit(tx: Transaction) {
    setEditing(tx);
    setTab("add");
    window.scrollTo({ top: 0 });
  }

  function deleteTx(tx: Transaction) {
    if (!window.confirm("Delete this entry? This can't be undone.")) return;
    dispatch({ type: "delete", id: tx.id });
    if (editing?.id === tx.id) setEditing(null);
  }

  function loadSample() {
    if (!isEmpty && !window.confirm("This replaces your current entries and goal with sample data. Continue?")) return;
    setEditing(null);
    setFilters(NO_FILTERS);
    dispatch({ type: "replaceAll", state: buildSampleState(today) });
    setTab("dashboard");
  }

  function resetAll() {
    if (!window.confirm("Delete ALL entries and your goal from this browser? This can't be undone.")) return;
    setEditing(null);
    setFilters(NO_FILTERS);
    dispatch({ type: "reset" });
    setTab("dashboard");
  }

  return (
    <div className="min-h-screen pb-8">
      <header className="bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Logo size={44} />
          <div>
            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-2xl">
              Money<span className="text-teal-700">Wise</span>
            </h1>
            <p className="text-sm text-slate-600">Pocket money and savings tracker</p>
          </div>
        </div>
      </header>
      <Tabs active={tab} onChange={go} />

      <main className="mx-auto max-w-3xl px-4 py-4 sm:py-6">
        {!storageOk && (
          <div role="alert" className="mb-4 rounded-lg border border-amber-400 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">
            Your browser isn't letting MoneyWise save data (private mode or blocked storage). Entries will be lost when you close or refresh this page.
          </div>
        )}

        <Panel id="dashboard" active={tab}>
          <SummaryCards totals={t} />
          {isEmpty ? (
            <Card title="Welcome to MoneyWise">
              <p className="mb-4 text-slate-600">Log the pocket money you receive and what you spend, and track a savings goal. Everything stays in this browser.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => go("add")} className={btnPrimary}>
                  Add your first entry
                </button>
                <button type="button" onClick={loadSample} className={btnSecondary}>
                  Try sample data
                </button>
              </div>
            </Card>
          ) : (
            <CategoryChart data={byCategory} />
          )}
          <GoalSummary goal={state.goal} balancePaise={t.balancePaise} today={today} onManage={() => go("goal")} />
          <AlertsPanel alerts={dashboardAlerts(alerts)} />
        </Panel>

        <Panel id="add" active={tab}>
          <TransactionForm key={editing?.id ?? "new"} today={today} editing={editing} onSubmit={submitTx} onCancel={() => go("history")} />
        </Panel>

        <Panel id="history" active={tab}>
          <TransactionList visible={visible} totalCount={state.transactions.length} today={today} filters={filters} onFilters={setFilters} onEdit={startEdit} onDelete={deleteTx} />
        </Panel>

        <Panel id="goal" active={tab}>
          <GoalCard
            goal={state.goal}
            balancePaise={t.balancePaise}
            today={today}
            onSave={(goal) => dispatch({ type: "setGoal", goal })}
            onClear={() => dispatch({ type: "clearGoal" })}
          />
          <BudgetCard
            budgetPaise={state.budgetPaise}
            transactions={state.transactions}
            today={today}
            onSave={(budgetPaise) => dispatch({ type: "setBudget", budgetPaise })}
            onClear={() => dispatch({ type: "clearBudget" })}
          />
        </Panel>

        <Panel id="rewards" active={tab}>
          <RewardsPanel state={state} today={today} />
        </Panel>
      </main>

      <footer className="mx-auto max-w-3xl px-4 text-sm text-slate-600">
        <p>Your data stays in this browser. No account, nothing sent to a server. Use made-up data only.</p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          <button type="button" onClick={loadSample} className="min-h-11 font-medium text-teal-800 underline underline-offset-2">
            Load sample data
          </button>
          <button type="button" onClick={resetAll} className="min-h-11 font-medium text-rose-800 underline underline-offset-2">
            Clear all data
          </button>
        </div>
      </footer>
    </div>
  );
}
