"use client"

import { useState, useEffect } from "react"
import { useBudget } from "@/hooks/use-budget"
import { useAutoLock } from "@/hooks/use-auto-lock"
import { DashboardHeader } from "@/components/budget/dashboard-header"
import { IncomeInput } from "@/components/budget/income-input"
import { PercentageEditor } from "@/components/budget/percentage-editor"
import { BudgetBreakdown } from "@/components/budget/budget-breakdown"
import { BudgetChart } from "@/components/budget/budget-chart"
import { SavingsTracker } from "@/components/budget/savings-tracker"
import { MonthlyHistory } from "@/components/budget/monthly-history"
import { PinLockScreen } from "@/components/budget/pin-lock-screen"
import { Skeleton } from "@/components/ui/skeleton"
import { hashPassphrase, verifyPassphrase } from "@/lib/crypto"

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

  const [isLocked, setIsLocked] = useState(true)
  const [hasPin, setHasPin] = useState(false)
  const [viewMode, setViewMode] = useState<"monthly" | "yearly">("monthly")

  // Check if PIN exists on mount
  useEffect(() => {
    const pinHash = localStorage.getItem("budget_pin_hash")
    setHasPin(!!pinHash)
    if (!pinHash) {
      setIsLocked(false)
    }
  }, [])

  const { unlock } = useAutoLock({
    timeout: 5 * 60 * 1000, // 5 minutes
    onLock: () => setIsLocked(true),
  })

  const handleSetPin = async (pin: string) => {
    try {
      const hash = await hashPassphrase(pin)
      localStorage.setItem("budget_pin_hash", hash)
      setHasPin(true)
      setIsLocked(false)
      unlock()
    } catch (error) {
      console.error("[v0] Failed to set PIN:", error)
      throw error
    }
  }

  const handleUnlockPin = async (pin: string) => {
    try {
      const storedHash = localStorage.getItem("budget_pin_hash")
      if (!storedHash) throw new Error("No PIN set")

      const isValid = await verifyPassphrase(pin, storedHash)
      if (!isValid) throw new Error("Invalid PIN")

      setIsLocked(false)
      unlock()
    } catch (error) {
      console.error("[v0] Unlock failed:", error)
      throw error
    }
  }

  if (isLocked) {
    return (
      <PinLockScreen
        onSetPin={handleSetPin}
        onUnlock={handleUnlockPin}
        hasExistingPin={hasPin}
      />
    )
  }

  // Show skeleton while loading persisted data
  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-background p-3 sm:p-4 md:p-8">
        <div className="mx-auto w-full max-w-7xl flex flex-col gap-4 sm:gap-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-3">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
            <Skeleton className="h-64 lg:col-span-2" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-3 sm:p-4 md:p-8">
      <div className="mx-auto w-full max-w-7xl flex flex-col gap-4 sm:gap-6">
        {/* Header with view toggle, export, dark mode, and lock */}
        <DashboardHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onExportJSON={exportJSON}
          onExportCSV={exportCSV}
          onClearAll={clearAll}
          hasData={data.months.length > 0}
          onLock={() => setIsLocked(true)}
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

        {/* Main content grid */}
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-4 sm:gap-6 lg:col-span-2">
            {/* Inputs */}
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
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

            {/* Savings tracker - scrollable on mobile */}
            <div className="w-full overflow-x-auto rounded-lg border border-border">
              <div className="min-w-min">
                <SavingsTracker
                  months={data.months}
                  currentSavings={breakdown.savings}
                  income={data.currentIncome}
                  onLogMonth={logMonth}
                  onRemoveMonth={removeMonth}
                />
              </div>
            </div>
          </div>

          {/* Pie chart */}
          <div className="flex flex-col items-center justify-center">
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
        </div>

        {/* Monthly history - scrollable on mobile */}
        <div className="w-full overflow-x-auto rounded-lg border border-border">
          <div className="min-w-[600px]">
            <MonthlyHistory months={data.months} />
          </div>
        </div>
      </div>
    </main>
  )
}
