"use client"

import { useEffect, useState } from "react"
import { formatCurrency, getMonthName } from "@/lib/utils"
import type { YearlyAnalytics } from "@/lib/types"
import { TrendingUp, TrendingDown, Wallet, Repeat, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const [data, setData] = useState<YearlyAnalytics | null>(null)
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    fetch(`/api/analytics?year=${currentYear}`)
      .then((r) => r.json())
      .then(setData)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const monthData = data.monthlySummaries[currentMonth]

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Dashboard</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Resumen de {getMonthName(currentMonth)} {currentYear}
          </p>
        </div>
        <Link href="/transactions">
          <Button className="w-full sm:w-auto">
            Nueva transacción
            <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>

      <div className="neon-line" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryCard
          label="Ingresos"
          value={monthData?.income ?? 0}
          icon={TrendingUp}
          color="green"
        />
        <SummaryCard
          label="Gastos"
          value={monthData?.expenses ?? 0}
          icon={TrendingDown}
          color="pink"
        />
        <SummaryCard
          label="Balance"
          value={monthData?.balance ?? 0}
          icon={Wallet}
          color="cyan"
        />
        <SummaryCard
          label="Suscripciones"
          value={data.subscriptionTotal}
          icon={Repeat}
          color="purple"
          isCurrency={false}
          suffix="/año"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <div className="glass-card rounded-xl p-3 sm:rounded-2xl sm:p-5">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground sm:text-xs">
            <TrendingDown className="size-2.5 text-neon-pink sm:size-3" />
            Suscripciones gasto/mes
          </div>
          <p className="mt-1 text-sm font-bold text-neon-pink sm:text-lg">{formatCurrency(data.subscriptionTotal / 12)}</p>
        </div>
        <div className="glass-card rounded-xl p-3 sm:rounded-2xl sm:p-5">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground sm:text-xs">
            <TrendingUp className="size-2.5 text-neon-green sm:size-3" />
            Suscripciones ingreso/mes
          </div>
          <p className="mt-1 text-sm font-bold text-neon-green sm:text-lg">{formatCurrency(data.recurringIncomeTotal / 12)}</p>
        </div>
        <div className="glass-card rounded-xl p-3 sm:rounded-2xl sm:p-5">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground sm:text-xs">
            <Repeat className="size-2.5 text-neon-purple sm:size-3" />
            Neto suscripciones/mes
          </div>
          <p className={`mt-1 text-sm font-bold ${(data.recurringIncomeTotal - data.subscriptionTotal) >= 0 ? "text-neon-green" : "text-neon-pink"} sm:text-lg`}>
            {formatCurrency((data.recurringIncomeTotal - data.subscriptionTotal) / 12)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-4 sm:p-6">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:mb-4 sm:text-sm">
            Balance mensual
          </h3>
          <div className="space-y-2.5 sm:space-y-3">
            {data.monthlySummaries.slice(0, 6).map((m) => (
              <div key={m.month} className="flex items-center gap-2 sm:gap-3">
                <span className="w-7 text-[10px] text-muted-foreground sm:w-8 sm:text-xs">
                  {getMonthName(m.month).slice(0, 3)}
                </span>
                <div className="flex-1">
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary sm:h-2">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-neon-green to-neon-cyan transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.abs(m.income) /
                            (Math.max(
                              ...data.monthlySummaries.map((x) => Math.max(x.income, Math.abs(x.expenses)))
                            ) || 1) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="w-16 text-right text-[10px] font-medium text-neon-green sm:w-24 sm:text-xs">
                  {formatCurrency(m.income)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-6">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:mb-4 sm:text-sm">
            Top categorías de gasto
          </h3>
          <div className="space-y-2.5 sm:space-y-3">
            {data.topCategories.slice(0, 6).map((cat) => (
              <div key={cat.name} className="flex items-center gap-2 sm:gap-3">
                <div
                  className="size-2.5 shrink-0 rounded-full sm:size-3"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="flex-1 truncate text-xs text-foreground sm:text-sm">{cat.name}</span>
                <span className="text-[10px] text-muted-foreground sm:text-xs">
                  {cat.percentage.toFixed(1)}%
                </span>
                <span className="w-16 text-right text-[10px] font-medium text-neon-pink sm:w-20 sm:text-xs">
                  {formatCurrency(cat.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-4 sm:p-6">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:mb-4 sm:text-sm">
          Resumen anual {currentYear}
        </h3>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <div className="text-center">
            <p className="text-base font-bold text-neon-green sm:text-2xl">
              {formatCurrency(data.totalIncome)}
            </p>
            <p className="text-[10px] text-muted-foreground sm:text-xs">Total ingresos</p>
          </div>
          <div className="text-center">
            <p className="text-base font-bold text-neon-pink sm:text-2xl">
              {formatCurrency(data.totalExpenses)}
            </p>
            <p className="text-[10px] text-muted-foreground sm:text-xs">Total gastos</p>
          </div>
          <div className="text-center">
            <p className={`text-base font-bold ${data.totalBalance >= 0 ? "text-neon-cyan" : "text-neon-pink"} sm:text-2xl`}>
              {formatCurrency(data.totalBalance)}
            </p>
            <p className="text-[10px] text-muted-foreground sm:text-xs">Balance anual</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
  isCurrency = true,
  suffix,
}: {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string }>
  color: "green" | "pink" | "cyan" | "purple"
  isCurrency?: boolean
  suffix?: string
}) {
  const colorMap = {
    green: { bg: "bg-neon-green/10", icon: "text-neon-green", value: "text-neon-green" },
    pink: { bg: "bg-neon-pink/10", icon: "text-neon-pink", value: "text-neon-pink" },
    cyan: { bg: "bg-neon-cyan/10", icon: "text-neon-cyan", value: "text-neon-cyan" },
    purple: { bg: "bg-neon-purple/10", icon: "text-neon-purple", value: "text-neon-purple" },
  }

  const c = colorMap[color]

  return (
    <div className="glass-card glass-card-hover rounded-xl p-3 transition-all duration-300 sm:rounded-2xl sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs">{label}</span>
        <div className={`flex size-7 items-center justify-center rounded-lg sm:size-9 sm:rounded-xl ${c.bg}`}>
          <Icon className={`size-3 sm:size-4 ${c.icon}`} />
        </div>
      </div>
      <p className={`mt-2 text-base font-bold ${c.value} sm:mt-3 sm:text-2xl`}>
        {isCurrency ? formatCurrency(value) : `${value}${suffix || ""}`}
      </p>
    </div>
  )
}
