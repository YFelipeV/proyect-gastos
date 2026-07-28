"use client"

import { useEffect, useState } from "react"
import { formatCurrency, getMonthName } from "@/lib/utils"
import type { YearlyAnalytics } from "@/lib/types"
import { BarChart3, TrendingUp, TrendingDown } from "lucide-react"

export default function AnalyticsPage() {
  const [data, setData] = useState<YearlyAnalytics | null>(null)
  const [year, setYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetch(`/api/analytics?year=${year}`)
      .then((r) => r.json())
      .then(setData)
  }, [year])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const maxVal = Math.max(
    ...data.monthlySummaries.map((m) => Math.max(m.income, Math.abs(m.expenses))),
    1
  )

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Análisis</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">Visualiza tus finanzas del año</p>
        </div>
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <button
            onClick={() => setYear(year - 1)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary"
          >
            {year - 1}
          </button>
          <span className="min-w-[50px] text-center text-sm font-bold text-primary sm:min-w-[60px]">{year}</span>
          <button
            onClick={() => setYear(year + 1)}
            className="rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary"
          >
            {year + 1}
          </button>
        </div>
      </div>

      <div className="neon-line" />

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground sm:gap-2 sm:text-xs">
            <TrendingUp className="size-2.5 text-neon-green sm:size-3" />
            Ingresos
          </div>
          <p className="mt-1 text-sm font-bold text-neon-green sm:text-xl">{formatCurrency(data.totalIncome)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground sm:gap-2 sm:text-xs">
            <TrendingDown className="size-2.5 text-neon-pink sm:size-3" />
            Gastos
          </div>
          <p className="mt-1 text-sm font-bold text-neon-pink sm:text-xl">{formatCurrency(data.totalExpenses)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground sm:gap-2 sm:text-xs">
            <BarChart3 className="size-2.5 text-neon-cyan sm:size-3" />
            Balance
          </div>
          <p className={`mt-1 text-sm font-bold ${data.totalBalance >= 0 ? "text-neon-cyan" : "text-neon-pink"} sm:text-xl`}>
            {formatCurrency(data.totalBalance)}
          </p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-4 sm:p-6">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:mb-6 sm:text-sm">
          Ingresos vs Gastos mensuales
        </h3>
        <div className="space-y-2 sm:space-y-3">
          {data.monthlySummaries.map((m) => (
            <div key={m.month} className="flex items-center gap-2 sm:gap-3">
              <span className="w-7 text-[10px] text-muted-foreground sm:w-10 sm:text-xs">
                {getMonthName(m.month).slice(0, 3)}
              </span>
              <div className="flex flex-1 gap-0.5 sm:gap-1">
                <div className="h-4 flex-1 overflow-hidden rounded-r bg-secondary sm:h-6">
                  <div
                    className="h-full rounded-r bg-gradient-to-r from-neon-green/80 to-neon-green transition-all duration-500"
                    style={{ width: `${(m.income / maxVal) * 100}%` }}
                  />
                </div>
                <div className="h-4 flex-1 overflow-hidden rounded-r bg-secondary sm:h-6">
                  <div
                    className="h-full rounded-r bg-gradient-to-r from-neon-pink/80 to-neon-pink transition-all duration-500"
                    style={{ width: `${(Math.abs(m.expenses) / maxVal) * 100}%` }}
                  />
                </div>
              </div>
              <div className="hidden w-36 justify-end gap-3 text-xs sm:flex">
                <span className="text-neon-green">+{formatCurrency(m.income)}</span>
                <span className="text-neon-pink">-{formatCurrency(m.expenses)}</span>
              </div>
              <div className="flex flex-col items-end gap-0 sm:hidden">
                <span className="text-[9px] font-medium text-neon-green">+{formatCurrency(m.income)}</span>
                <span className="text-[9px] font-medium text-neon-pink">-{formatCurrency(m.expenses)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-4 text-[10px] text-muted-foreground sm:gap-6 sm:text-xs">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-neon-green sm:size-2" /> Ingresos
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-neon-pink sm:size-2" /> Gastos
          </span>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-4 sm:p-6">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:mb-6 sm:text-sm">
          Gastos por categoría
        </h3>
        {data.topCategories.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground sm:text-sm">No hay datos de gastos este año</p>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {data.topCategories.map((cat) => (
              <div key={cat.name} className="space-y-1 sm:space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs text-foreground sm:gap-2 sm:text-sm">
                    <span className="size-2 rounded-full sm:size-3" style={{ backgroundColor: cat.color }} />
                    {cat.name}
                  </span>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-[10px] text-muted-foreground sm:text-xs">{cat.percentage.toFixed(1)}%</span>
                    <span className="text-xs font-medium text-neon-pink sm:text-sm">{formatCurrency(cat.amount)}</span>
                  </div>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-secondary sm:h-2">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${cat.percentage}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
