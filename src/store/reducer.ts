import type { AppState, Goal, Transaction } from "../types";
import { EMPTY_STATE } from "./storage";

export type Action =
  | { type: "add"; tx: Transaction }
  | { type: "update"; tx: Transaction }
  | { type: "delete"; id: string }
  | { type: "setGoal"; goal: Goal }
  | { type: "clearGoal" }
  | { type: "setBudget"; budgetPaise: number }
  | { type: "clearBudget" }
  | { type: "replaceAll"; state: AppState }
  | { type: "reset" };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "add":
      return { ...state, transactions: [...state.transactions, action.tx] };
    case "update":
      return { ...state, transactions: state.transactions.map((t) => (t.id === action.tx.id ? action.tx : t)) };
    case "delete":
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };
    case "setGoal":
      return { ...state, goal: action.goal };
    case "clearGoal":
      return { ...state, goal: null };
    case "setBudget":
      return { ...state, budgetPaise: action.budgetPaise };
    case "clearBudget":
      return { ...state, budgetPaise: null };
    case "replaceAll":
      return action.state;
    case "reset":
      return EMPTY_STATE;
  }
}
