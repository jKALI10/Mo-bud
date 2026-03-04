"use client"

import { Settings2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"

interface PercentageEditorProps {
  needsPercent: number
  wantsPercent: number
  savingsPercent: number
  onPercentagesChange: (needs: number, wants: number, savings: number) => void
}

/**
 * Allows the user to customize category percentages.
 * Uses linked sliders: adjusting one category proportionally adjusts the others
 * so that the total always sums to 100%.
 */
export function PercentageEditor({
  needsPercent,
  wantsPercent,
  savingsPercent,
  onPercentagesChange,
}: PercentageEditorProps) {
  const handleNeedsChange = (value: number[]) => {
    const newNeeds = value[0]
    const remaining = 100 - newNeeds
    const oldOtherTotal = wantsPercent + savingsPercent
    if (oldOtherTotal === 0) {
      onPercentagesChange(newNeeds, Math.round(remaining / 2), remaining - Math.round(remaining / 2))
    } else {
      const newWants = Math.round((wantsPercent / oldOtherTotal) * remaining)
      const newSavings = remaining - newWants
      onPercentagesChange(newNeeds, newWants, Math.max(0, newSavings))
    }
  }

  const handleWantsChange = (value: number[]) => {
    const newWants = value[0]
    const remaining = 100 - newWants
    const oldOtherTotal = needsPercent + savingsPercent
    if (oldOtherTotal === 0) {
      onPercentagesChange(Math.round(remaining / 2), newWants, remaining - Math.round(remaining / 2))
    } else {
      const newNeeds = Math.round((needsPercent / oldOtherTotal) * remaining)
      const newSavings = remaining - newNeeds
      onPercentagesChange(newNeeds, newWants, Math.max(0, newSavings))
    }
  }

  const handleSavingsChange = (value: number[]) => {
    const newSavings = value[0]
    const remaining = 100 - newSavings
    const oldOtherTotal = needsPercent + wantsPercent
    if (oldOtherTotal === 0) {
      onPercentagesChange(Math.round(remaining / 2), remaining - Math.round(remaining / 2), newSavings)
    } else {
      const newNeeds = Math.round((needsPercent / oldOtherTotal) * remaining)
      const newWants = remaining - newNeeds
      onPercentagesChange(newNeeds, Math.max(0, newWants), newSavings)
    }
  }

  const resetDefaults = () => {
    onPercentagesChange(50, 30, 20)
  }

  const categories = [
    {
      label: "Needs",
      value: needsPercent,
      onChange: handleNeedsChange,
      color: "bg-needs",
      description: "Housing, food, utilities, insurance",
    },
    {
      label: "Wants",
      value: wantsPercent,
      onChange: handleWantsChange,
      color: "bg-wants",
      description: "Entertainment, dining out, hobbies",
    },
    {
      label: "Savings",
      value: savingsPercent,
      onChange: handleSavingsChange,
      color: "bg-savings",
      description: "Emergency fund, investments, debt payoff",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Settings2 className="size-4 text-primary" />
          </div>
          Budget Split
        </CardTitle>
        <CardDescription className="flex items-center justify-between">
          <span>Customize your allocation percentages</span>
          {(needsPercent !== 50 || wantsPercent !== 30 || savingsPercent !== 20) && (
            <Button variant="ghost" size="sm" onClick={resetDefaults} className="h-auto p-0 text-xs text-primary">
              Reset to 50/30/20
            </Button>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-6">
          {categories.map((cat) => (
            <div key={cat.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`size-3 rounded-full ${cat.color}`} />
                  <span className="text-sm font-medium">{cat.label}</span>
                </div>
                <span className="text-sm font-bold tabular-nums">{cat.value}%</span>
              </div>
              <Slider
                value={[cat.value]}
                onValueChange={cat.onChange}
                min={0}
                max={100}
                step={1}
                aria-label={`${cat.label} percentage`}
              />
              <p className="text-xs text-muted-foreground">{cat.description}</p>
            </div>
          ))}
          {/* Visual bar showing the split */}
          <div className="flex h-3 w-full overflow-hidden rounded-full">
            <div className="bg-needs transition-all" style={{ width: `${needsPercent}%` }} />
            <div className="bg-wants transition-all" style={{ width: `${wantsPercent}%` }} />
            <div className="bg-savings transition-all" style={{ width: `${savingsPercent}%` }} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
