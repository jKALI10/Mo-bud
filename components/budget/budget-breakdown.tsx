"use client"

import { Home, ShoppingBag, PiggyBank } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface BudgetBreakdownProps {
  income: number
  needs: number
  wants: number
  savings: number
  needsPercent: number
  wantsPercent: number
  savingsPercent: number
  viewMode: "monthly" | "yearly"
}

const formatCurrency = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  })

export function BudgetBreakdown({
  income,
  needs,
  wants,
  savings,
  needsPercent,
  wantsPercent,
  savingsPercent,
  viewMode,
}: BudgetBreakdownProps) {
  const multiplier = viewMode === "yearly" ? 12 : 1
  const period = viewMode === "yearly" ? "/yr" : "/mo"

  const categories = [
    {
      label: "Needs",
      icon: Home,
      amount: needs * multiplier,
      percent: needsPercent,
      colorClass: "text-needs",
      bgClass: "bg-needs/10",
      progressColor: "[&_[data-slot=progress-indicator]]:bg-needs",
      description: "Essentials like housing, bills & groceries",
    },
    {
      label: "Wants",
      icon: ShoppingBag,
      amount: wants * multiplier,
      percent: wantsPercent,
      colorClass: "text-wants",
      bgClass: "bg-wants/10",
      progressColor: "[&_[data-slot=progress-indicator]]:bg-wants",
      description: "Non-essentials like dining & entertainment",
    },
    {
      label: "Savings",
      icon: PiggyBank,
      amount: savings * multiplier,
      percent: savingsPercent,
      colorClass: "text-savings",
      bgClass: "bg-savings/10",
      progressColor: "[&_[data-slot=progress-indicator]]:bg-savings",
      description: "Investments, emergency fund & debt payoff",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {categories.map((cat) => (
        <Card key={cat.label} className="relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`flex size-8 items-center justify-center rounded-lg ${cat.bgClass}`}>
                  <cat.icon className={`size-4 ${cat.colorClass}`} />
                </div>
                <span className="text-sm font-medium text-muted-foreground">{cat.label}</span>
              </div>
              <span className={`text-xs font-bold ${cat.colorClass}`}>
                {cat.percent}%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <p className={`text-2xl font-bold tracking-tight ${income === 0 ? "text-muted-foreground" : ""}`}>
                {formatCurrency(cat.amount)}
                <span className="text-xs font-normal text-muted-foreground">{period}</span>
              </p>
              <Progress
                value={cat.percent}
                className={`h-2 bg-muted ${cat.progressColor}`}
                aria-label={`${cat.label} is ${cat.percent}% of income`}
              />
              <p className="text-xs text-muted-foreground">{cat.description}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
