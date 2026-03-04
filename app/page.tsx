"use client"

import { useState } from "react"
import { useBudget } from "@/hooks/use-budget"
import { DashboardHeader } from "@/components/budget/dashboard-header"
import { IncomeInput } from "@/components/budget/income-input"
import { PercentageEditor } from "@/components/budget/percentage-editor"
import { BudgetBreakdown } from "@/components/budget/budget-breakdown"
import { BudgetChart } from "@/components/budget/budget-chart"
import { SavingsTracker } from "@/components/budget/savings-tracker"
import { MonthlyHistory } from "@/components/budget/monthly-history"
import { Skeleton } from "@/components/ui/skeleton"

export default function BudgetDashboard() {
  const {
    data,
    isLoaded,
    breakdown,
    setIncome,
    setPercentages,
    logMonth,
    removeMonth,
    clearAll,
    exportJSON,
    exportCSV,
  } = useBudget()

  const [viewMode, setViewMode] = useState<"monthly" | "yearly">("monthly")

  // Show skeleton while loading persisted data
  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-background p-4 md:p-8">
        <div className="mx-auto max-w-6xl flex flex-col gap-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-64 lg:col-span-2" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl flex flex-col gap-6">
        {/* Header with view toggle, export, and dark mode */}
        <DashboardHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onExportJSON={exportJSON}
          onExportCSV={exportCSV}
          onClearAll={clearAll}
          hasData={data.months.length > 0}
        />

        {/* Budget breakdown cards with real-time calculations */}
        <BudgetBreakdown
          income={data.currentIncome}
          needs={breakdown.needs}
          wants={breakdown.wants}
          savings={breakdown.savings}
          needsPercent={data.needsPercent}
          wantsPercent={data.wantsPercent}
          savingsPercent={data.savingsPercent}
          viewMode={viewMode}
        />

        {/* Main content grid: left side inputs, right side chart */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <div className="grid gap-6 md:grid-cols-2">
              <IncomeInput
                income={data.currentIncome}
                onIncomeChange={setIncome}
              />
              <PercentageEditor
                needsPercent={data.needsPercent}
                wantsPercent={data.wantsPercent}
                savingsPercent={data.savingsPercent}
                onPercentagesChange={setPercentages}
              />
            </div>

            {/* Savings tracker with cumulative totals */}
            <SavingsTracker
              months={data.months}
              currentSavings={breakdown.savings}
              income={data.currentIncome}
              onLogMonth={logMonth}
              onRemoveMonth={removeMonth}
            />
          </div>

          {/* Pie chart */}
          <BudgetChart
            needs={breakdown.needs}
            wants={breakdown.wants}
            savings={breakdown.savings}
            needsPercent={data.needsPercent}
            wantsPercent={data.wantsPercent}
            savingsPercent={data.savingsPercent}
            income={data.currentIncome}
          />
        </div>

        {/* Monthly history stacked bar chart */}
        <MonthlyHistory months={data.months} />
      </div>
    </main>
  )
}
