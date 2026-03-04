"use client"

import { useState, useEffect, useCallback } from "react"
import type { BudgetData, MonthEntry } from "@/lib/budget-types"
import { DEFAULT_BUDGET_DATA } from "@/lib/budget-types"

const STORAGE_KEY = "budgetwise-data"

/**
 * Custom hook to manage all budget state with localStorage persistence.
 * Handles income input, percentage adjustments, month logging, and savings accumulation.
 */
export function useBudget() {
  const [data, setData] = useState<BudgetData>(DEFAULT_BUDGET_DATA)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load persisted data from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as BudgetData
        setData(parsed)
      }
    } catch {
      // Gracefully handle corrupted data
      console.warn("Failed to load budget data from localStorage")
    }
    setIsLoaded(true)
  }, [])

  // Persist data to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      } catch {
        console.warn("Failed to save budget data to localStorage")
      }
    }
  }, [data, isLoaded])

  // Update current income value
  const setIncome = useCallback((income: number) => {
    // Validation: prevent negative income
    const validIncome = Math.max(0, income)
    setData((prev) => ({ ...prev, currentIncome: validIncome }))
  }, [])

  // Update category percentages (must sum to 100)
  const setPercentages = useCallback(
    (needs: number, wants: number, savings: number) => {
      setData((prev) => ({
        ...prev,
        needsPercent: needs,
        wantsPercent: wants,
        savingsPercent: savings,
      }))
    },
    []
  )

  // Calculated budget breakdown based on current income and percentages
  const breakdown = {
    needs: (data.currentIncome * data.needsPercent) / 100,
    wants: (data.currentIncome * data.wantsPercent) / 100,
    savings: (data.currentIncome * data.savingsPercent) / 100,
  }

  /**
   * Savings Accumulation (recursive-style logic):
   * totalSavings = previousTotal + currentSavings
   *
   * When a month is logged, the savings from that month are added
   * to the running total from all previous months.
   */
  const logMonth = useCallback(
    (monthLabel: string) => {
      setData((prev) => {
        const needs = (prev.currentIncome * prev.needsPercent) / 100
        const wants = (prev.currentIncome * prev.wantsPercent) / 100
        const savings = (prev.currentIncome * prev.savingsPercent) / 100

        // Recursive savings accumulation: add current savings to previous total
        const previousTotal =
          prev.months.length > 0
            ? prev.months[prev.months.length - 1].totalSavings
            : 0
        const totalSavings = previousTotal + savings

        const entry: MonthEntry = {
          id: crypto.randomUUID(),
          month: monthLabel,
          income: prev.currentIncome,
          needsPercent: prev.needsPercent,
          wantsPercent: prev.wantsPercent,
          savingsPercent: prev.savingsPercent,
          needs,
          wants,
          savings,
          totalSavings,
          createdAt: new Date().toISOString(),
        }

        return { ...prev, months: [...prev.months, entry] }
      })
    },
    []
  )

  // Remove a specific month entry and recalculate running savings totals
  const removeMonth = useCallback((id: string) => {
    setData((prev) => {
      const filtered = prev.months.filter((m) => m.id !== id)
      // Recalculate cumulative savings after removal
      let runningTotal = 0
      const recalculated = filtered.map((m) => {
        runningTotal += m.savings
        return { ...m, totalSavings: runningTotal }
      })
      return { ...prev, months: recalculated }
    })
  }, [])

  // Clear all data and reset to defaults
  const clearAll = useCallback(() => {
    setData(DEFAULT_BUDGET_DATA)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  // Export data as JSON
  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "budgetwise-data.json"
    a.click()
    URL.revokeObjectURL(url)
  }, [data])

  // Export data as CSV
  const exportCSV = useCallback(() => {
    if (data.months.length === 0) return
    const headers = [
      "Month",
      "Income",
      "Needs %",
      "Wants %",
      "Savings %",
      "Needs",
      "Wants",
      "Savings",
      "Total Savings",
    ]
    const rows = data.months.map((m) => [
      m.month,
      m.income,
      m.needsPercent,
      m.wantsPercent,
      m.savingsPercent,
      m.needs.toFixed(2),
      m.wants.toFixed(2),
      m.savings.toFixed(2),
      m.totalSavings.toFixed(2),
    ])
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "budgetwise-data.csv"
    a.click()
    URL.revokeObjectURL(url)
  }, [data])

  return {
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
  }
}
