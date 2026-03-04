"use client"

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
  if (months.length === 0) return null

  // Show the last 12 months
  const chartData = months.slice(-12).map((m) => ({
    month: m.month.length > 8 ? m.month.slice(0, 3) + " " + m.month.split(" ").pop() : m.month,
    Needs: m.needs,
    Wants: m.wants,
    Savings: m.savings,
    "Total Savings": m.totalSavings,
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly History</CardTitle>
        <CardDescription>
          Budget breakdown over the last {months.slice(-12).length} month{months.slice(-12).length !== 1 ? "s" : ""} with cumulative savings trend
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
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
