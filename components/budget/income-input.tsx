"use client"

import { DollarSign } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface IncomeInputProps {
  income: number
  onIncomeChange: (value: number) => void
}

export function IncomeInput({ income, onIncomeChange }: IncomeInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "")
    const value = parseFloat(raw)
    // Handle empty inputs gracefully by setting to 0
    onIncomeChange(isNaN(value) ? 0 : value)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <DollarSign className="size-4 text-primary" />
          </div>
          Monthly Income
        </CardTitle>
        <CardDescription>Enter your total monthly income before taxes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          <Label htmlFor="income" className="sr-only">
            Monthly Income
          </Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
              $
            </span>
            <Input
              id="income"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={income === 0 ? "" : income.toString()}
              onChange={handleChange}
              className="pl-7 text-2xl font-semibold h-14 bg-secondary/50"
              aria-label="Monthly income amount"
            />
          </div>
          {income > 0 && (
            <p className="text-sm text-muted-foreground">
              Yearly: <span className="font-medium text-foreground">${(income * 12).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
