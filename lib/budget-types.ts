/** Represents a single month's budget entry */
export interface MonthEntry {
  id: string
  month: string // e.g. "March 2026"
  income: number
  needsPercent: number
  wantsPercent: number
  savingsPercent: number
  needs: number
  wants: number
  savings: number
  /** Running cumulative savings total: previousTotal + currentSavings */
  totalSavings: number
  createdAt: string
}

/** Top-level persisted state shape */
export interface BudgetData {
  months: MonthEntry[]
  currentIncome: number
  needsPercent: number
  wantsPercent: number
  savingsPercent: number
}

export const DEFAULT_BUDGET_DATA: BudgetData = {
  months: [],
  currentIncome: 0,
  needsPercent: 50,
  wantsPercent: 30,
  savingsPercent: 20,
}
