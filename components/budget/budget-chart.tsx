"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface BudgetChartProps {
  needs: number
  wants: number
  savings: number
  needsPercent: number
  wantsPercent: number
  savingsPercent: number
  income: number
}

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  })

// Colors matching our custom tokens
const COLORS = {
  needs: "oklch(0.6 0.16 250)",
  wants: "oklch(0.7 0.16 55)",
  savings: "oklch(0.65 0.18 155)",
}

export function BudgetChart({
  needs,
  wants,
  savings,
  needsPercent,
  wantsPercent,
  savingsPercent,
  income,
}: BudgetChartProps) {
  const data = [
    { name: "Needs", value: needs, percent: needsPercent, color: COLORS.needs },
    { name: "Wants", value: wants, percent: wantsPercent, color: COLORS.wants },
    { name: "Savings", value: savings, percent: savingsPercent, color: COLORS.savings },
  ]

  // Fallback data when income is 0
  const chartData = income === 0
    ? [
        { name: "Needs", value: needsPercent, percent: needsPercent, color: COLORS.needs },
        { name: "Wants", value: wantsPercent, percent: wantsPercent, color: COLORS.wants },
        { name: "Savings", value: savingsPercent, percent: savingsPercent, color: COLORS.savings },
      ]
    : data

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Allocation</CardTitle>
        <CardDescription>
          {income > 0
            ? `Distributing ${formatCurrency(income)} per month`
            : "Enter income to see your breakdown"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center gap-4">
        <div className="relative h-[200px] w-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => {
                  if (income === 0) return [`${value}%`, name]
                  return [formatCurrency(value), name]
                }}
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                  color: "var(--color-card-foreground)",
                  fontSize: "13px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="text-lg font-bold">
              {income > 0 ? formatCurrency(income) : "--"}
            </span>
          </div>
        </div>
        {/* Legend */}
        <div className="flex gap-4">
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <div
                className="size-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs text-muted-foreground">{entry.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
