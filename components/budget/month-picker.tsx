'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface MonthPickerProps {
  selectedMonth: Date
  onMonthChange: (month: Date) => void
  minDate?: Date
  maxDate?: Date
}

export function MonthPicker({
  selectedMonth,
  onMonthChange,
  minDate = new Date(1990, 0),
  maxDate = new Date(2100, 11),
}: MonthPickerProps) {
  const [displayMonth, setDisplayMonth] = useState(selectedMonth)
  const [isOpen, setIsOpen] = useState(false)
  const [focusedElement, setFocusedElement] = useState<HTMLButtonElement | null>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const handlePrevMonth = () => {
    const prev = new Date(displayMonth)
    prev.setMonth(prev.getMonth() - 1)
    if (prev >= minDate) {
      setDisplayMonth(prev)
    }
  }

  const handleNextMonth = () => {
    const next = new Date(displayMonth)
    next.setMonth(next.getMonth() + 1)
    if (next <= maxDate) {
      setDisplayMonth(next)
    }
  }

  const handleSelectMonth = (day: number) => {
    const selected = new Date(displayMonth)
    selected.setDate(1) // Set to first day of month
    onMonthChange(selected)
    setIsOpen(false)
  }

  const monthName = displayMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const currentMonthName = selectedMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  // Close popover when clicking outside
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  return (
    <div className="relative" ref={popoverRef}>
      <Button
        variant="outline"
        className="flex items-center gap-2"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Calendar className="size-4" />
        <span className="hidden sm:inline">{currentMonthName}</span>
        <span className="sm:hidden text-xs">{selectedMonth.getMonth() + 1}/{selectedMonth.getFullYear() % 100}</span>
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 p-4 bg-card border border-border rounded-lg shadow-lg z-50 w-72">
          {/* Month/Year Navigation */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrevMonth}
              disabled={displayMonth <= minDate}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="font-semibold text-sm">{monthName}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleNextMonth}
              disabled={displayMonth >= maxDate}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>

          {/* Month Selection Grid */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {Array.from({ length: 12 }).map((_, i) => {
              const date = new Date(displayMonth.getFullYear(), i, 1)
              const isSelected =
                selectedMonth.getFullYear() === date.getFullYear() &&
                selectedMonth.getMonth() === date.getMonth()
              const isDisabled = date < minDate || date > maxDate
              const monthShort = date.toLocaleString('en-US', { month: 'short' })

              return (
                <Button
                  key={i}
                  variant={isSelected ? 'default' : 'outline'}
                  className="h-10 text-xs"
                  disabled={isDisabled}
                  onClick={() => {
                    setDisplayMonth(date)
                    handleSelectMonth(1)
                  }}
                >
                  {monthShort}
                </Button>
              )
            })}
          </div>

          {/* Year Selection */}
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const prev = new Date(displayMonth)
                prev.setFullYear(prev.getFullYear() - 1)
                if (prev >= minDate) setDisplayMonth(prev)
              }}
              disabled={displayMonth.getFullYear() <= minDate.getFullYear()}
            >
              ← Yr
            </Button>
            <span className="font-semibold text-sm">{displayMonth.getFullYear()}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const next = new Date(displayMonth)
                next.setFullYear(next.getFullYear() + 1)
                if (next <= maxDate) setDisplayMonth(next)
              }}
              disabled={displayMonth.getFullYear() >= maxDate.getFullYear()}
            >
              Yr →
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
