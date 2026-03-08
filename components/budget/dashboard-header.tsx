"use client"

import { Moon, Sun, Download, FileJson, FileSpreadsheet, Trash2, Lock } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface DashboardHeaderProps {
  viewMode: "monthly" | "yearly"
  onViewModeChange: (mode: "monthly" | "yearly") => void
  onExportJSON: () => void
  onExportCSV: () => void
  onClearAll: () => void
  hasData: boolean
  onLock?: () => void
}

export function DashboardHeader({
  viewMode,
  onViewModeChange,
  onExportJSON,
  onExportCSV,
  onClearAll,
  hasData,
  onLock,
}: DashboardHeaderProps) {
  const { theme, setTheme } = useTheme()

  return (
    <header className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-balance">BudgetWise</h1>
        <p className="text-sm text-muted-foreground">
          Smart budgeting with the 50/30/20 rule
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {/* Monthly / Yearly toggle */}
        <Tabs value={viewMode} onValueChange={(v) => onViewModeChange(v as "monthly" | "yearly")}>
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Export dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Export or manage data">
              <Download className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onExportJSON} disabled={!hasData}>
              <FileJson className="size-4 mr-2" />
              Export as JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportCSV} disabled={!hasData}>
              <FileSpreadsheet className="size-4 mr-2" />
              Export as CSV
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onClearAll}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="size-4 mr-2" />
              Clear All Data
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Dark mode toggle */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle dark mode"
        >
          <Sun className="size-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
        </Button>

        {/* Lock button */}
        {onLock && (
          <Button
            variant="outline"
            size="icon"
            onClick={onLock}
            aria-label="Lock and encrypt"
            title="Lock app"
          >
            <Lock className="size-4" />
          </Button>
        )}
      </div>
    </header>
  )
}
