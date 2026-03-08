"use client"

import { useState } from "react"
import { TrendingUp, Plus, Trash2, Check } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MonthPicker } from "./month-picker"
import type { MonthEntry } from "@/lib/budget-types"

interface SavingsTrackerProps {
  months: MonthEntry[]
  currentSavings: number
  income: number
  onLogMonth: (monthLabel: string) => void
  onRemoveMonth: (id: string) => void
}

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  })

/**
 * SavingsTracker component tracks the cumulative savings over multiple months.
 * Uses recursive-style accumulation: totalSavings = previousTotal + currentSavings
 */
export function SavingsTracker({
  months,
  currentSavings,
  income,
  onLogMonth,
  onRemoveMonth,
}: SavingsTrackerProps) {
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const totalAccumulated =
    months.length > 0 ? months[months.length - 1].totalSavings : 0

  const toggleSelectEntry = (id: string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const selectAll = () => {
    if (selectedIds.size === months.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(months.map(m => m.id)))
    }
  }

  const deleteSelected = () => {
    selectedIds.forEach(id => onRemoveMonth(id))
    setSelectedIds(new Set())
  }

  const handleLog = () => {
    if (income <= 0) return
    
    // Format the selected month as "Month Year"
    const monthLabel = selectedMonth.toLocaleDateString("en-US", { 
      month: "long", 
      year: "numeric" 
    })
    
    onLogMonth(monthLabel)
    
    // Advance to next month
    const nextMonth = new Date(selectedMonth)
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    setSelectedMonth(nextMonth)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-savings/10">
            <TrendingUp className="size-4 text-savings" />
          </div>
          Savings Tracker
        </CardTitle>
        <CardDescription>
          Log each month to track cumulative savings over time
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {/* Accumulation summary */}
          <div className="rounded-xl bg-savings/5 p-4 border border-savings/20">
            <p className="text-xs text-muted-foreground mb-1">Total Accumulated Savings</p>
            <p className="text-3xl font-bold text-savings">
              {formatCurrency(totalAccumulated)}
            </p>
            {income > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                +{formatCurrency(currentSavings)} this month if logged
              </p>
            )}
          </div>

          {/* Log new month with calendar picker */}
          <div className="flex gap-2">
            <MonthPicker 
              selectedMonth={selectedMonth}
              onMonthChange={setSelectedMonth}
            />
            <Button
              onClick={handleLog}
              disabled={income <= 0}
              className="bg-savings text-savings-foreground hover:bg-savings/90"
            >
              <Plus className="size-4 mr-1" />
              Log Month
            </Button>
          </div>

          {/* Month history */}
          {months.length > 0 && (
            <div className="flex flex-col gap-3">
              {selectedIds.size > 0 && (
                <div className="flex gap-2 p-2 bg-destructive/10 rounded-lg border border-destructive/20">
                  <span className="text-sm font-medium flex-1">
                    {selectedIds.size} of {months.length} selected
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedIds(new Set())}
                    className="h-6"
                  >
                    Clear
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={deleteSelected}
                    className="h-6"
                  >
                    <Trash2 className="size-3.5 mr-1" />
                    Delete Selected
                  </Button>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={selectAll}
                  className="flex-1"
                >
                  <Check className="size-3.5 mr-1" />
                  {selectedIds.size === months.length && months.length > 0 ? "Deselect All" : "Select All"}
                </Button>
              </div>
              <ScrollArea className="max-h-[240px]">
                <div className="flex flex-col gap-2">
                {[...months].reverse().map((entry) => {
                  const isSelected = selectedIds.has(entry.id)
                  return (
                    <div
                      key={entry.id}
                      className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${
                        isSelected ? "bg-primary/10 border border-primary/30" : "bg-secondary/50 hover:bg-secondary/70"
                      }`}
                      onClick={() => toggleSelectEntry(entry.id)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectEntry(entry.id)}
                        className="size-4 rounded cursor-pointer"
                        aria-label={`Select ${entry.month}`}
                      />
                      <div className="flex flex-col gap-0.5 flex-1">
                        <span className="text-sm font-medium">{entry.month}</span>
                        <span className="text-xs text-muted-foreground">
                          Income: {formatCurrency(entry.income)} | Saved: {formatCurrency(entry.savings)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-end">
                          <span className="text-xs text-muted-foreground">Running Total</span>
                          <span className="text-sm font-bold text-savings">
                            {formatCurrency(entry.totalSavings)}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemoveMonth(entry.id)
                            selectedIds.delete(entry.id)
                          }}
                          aria-label={`Remove ${entry.month}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
                </div>
              </ScrollArea>
            </div>
          )}

          {months.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <PiggyBankIcon className="size-10 mb-2 opacity-30" />
              <p className="text-sm">No months logged yet</p>
              <p className="text-xs">Enter your income and log a month to start tracking</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function PiggyBankIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2" />
      <path d="M2 9.5a.5.5 0 1 0 1 0 .5.5 0 1 0-1 0" />
      <path d="M15 5a2 2 0 0 1-2 2" />
    </svg>
  )
}
