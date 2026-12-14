export type TxType = "in" | "out";

export interface Transaction {
  id: string;
  /** Local calendar date, YYYY-MM-DD */
  date: string;
  type: TxType;
  category: string;
  /** Positive integer, in paise (1 rupee = 100 paise) */
  amountPaise: number;
  note: string;
  /** Insertion time (ms) — tie-break for entries on the same date */
  createdAt: number;
}

export interface Goal {
  name: string;
  targetPaise: number;
  /** YYYY-MM-DD */
  targetDate: string;
  /** YYYY-MM-DD */
  createdAt: string;
}

export interface AppState {
  version: 1;
  transactions: Transaction[];
  goal: Goal | null;
  /** Monthly spending budget in paise; null = none set */
  budgetPaise: number | null;
}

export interface Filters {
  category: string; // "" = all
  from: string; // "" = no lower bound
  to: string; // "" = no upper bound
  query: string;
}

export type AlertTone = "good" | "warn" | "info";
export interface SmartAlert {
  id: string;
  tone: AlertTone;
  message: string;
}
