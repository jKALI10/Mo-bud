"use client"

import { useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { MonthEntry } from "@/lib/budget-types"

interface MonthlyHistoryProps {
  months: MonthEntry[]
}

const COLORS = {
  needs: "oklch(0.6 0.16 250)",
  wants: "oklch(0.7 0.16 55)",
  savings: "oklch(0.65 0.18 155)",
}

const formatCurrency = (value: number) =>
  `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`

export function MonthlyHistory({ months }: MonthlyHistoryProps) {
  const [visibleMonths, setVisibleMonths] = useState(12)

  if (months.length === 0) return null

  const maxVisibleMonths = Math.max(3, months.length)
  
  // Show the last N months based on slider
  const chartData = months.slice(-visibleMonths).map((m) => ({
    month: m.month.length > 8 ? m.month.slice(0, 3) + " " + m.month.split(" ").pop() : m.month,
    Needs: m.needs,
    Wants: m.wants,
    Savings: m.savings,
    "Total Savings": m.totalSavings,
  }))

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Monthly History</CardTitle>
            <CardDescription>
              Budget breakdown over the last {chartData.length} month{chartData.length !== 1 ? "s" : ""} with cumulative savings trend
            </CardDescription>
          </div>
          {months.length > 3 && (
            <div className="flex items-center gap-3 min-w-[200px]">
              <input
                type="range"
                min="3"
                max={maxVisibleMonths}
                value={visibleMonths}
                onChange={(e) => setVisibleMonths(Number(e.target.value))}
                className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                {visibleMonths}/{maxVisibleMonths}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="w-full overflow-x-auto">
        <div className="h-[300px] w-full min-w-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatCurrency}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                  color: "var(--color-card-foreground)",
                  fontSize: "13px",
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Bar
                dataKey="Needs"
                fill={COLORS.needs}
                radius={[4, 4, 0, 0]}
                stackId="budget"
              />
              <Bar
                dataKey="Wants"
                fill={COLORS.wants}
                radius={[0, 0, 0, 0]}
                stackId="budget"
              />
              <Bar
                dataKey="Savings"
                fill={COLORS.savings}
                radius={[0, 0, 0, 0]}
                stackId="budget"
              />
              <Line
                type="monotone"
                dataKey="Total Savings"
                stroke={COLORS.savings}
                strokeWidth={2}
                dot={{ r: 4, fill: COLORS.savings }}
                strokeDasharray="5 5"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
