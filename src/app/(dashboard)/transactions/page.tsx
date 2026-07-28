"use client"

import { useEffect, useState } from "react"
import { formatCurrency, formatDate, getMonthName } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown, ChevronLeft, ChevronRight } from "lucide-react"
import { TransactionDialog } from "@/components/transactions/transaction-dialog"
import { cn } from "@/lib/utils"

interface Transaction {
  id: string
  categoryId: string
  type: string
  amount: number
  description: string | null
  date: string
  category: {
    id: string
    name: string
    icon: string
    color: string
  }
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [month, setMonth] = useState(new Date().getMonth())
  const [year, setYear] = useState(new Date().getFullYear())
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)

  function load() {
    fetch(`/api/transactions?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then(setTransactions)
  }

  useEffect(() => {
    load()
  }, [month, year])

  const filtered = transactions.filter((t) => filter === "all" || t.type === filter)
  const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(year - 1) }
    else setMonth(month - 1)
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(year + 1) }
    else setMonth(month + 1)
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta transacción?")) return
    await fetch(`/api/transactions/${id}`, { method: "DELETE" })
    load()
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Transacciones</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">Gestiona tus ingresos y gastos</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setDialogOpen(true) }}
          className="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Nueva transacción
        </Button>
      </div>

      <div className="neon-line" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="text-muted-foreground hover:text-primary">
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[120px] text-center text-xs font-semibold text-foreground sm:min-w-[140px] sm:text-sm">
            {getMonthName(month)} {year}
          </span>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="text-muted-foreground hover:text-primary">
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="flex gap-1.5 sm:gap-2">
          {(["all", "income", "expense"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "flex-1 rounded-lg border px-2 py-1.5 text-[10px] font-medium transition-all sm:flex-none sm:px-3 sm:text-xs",
                filter === f
                  ? f === "income"
                    ? "border-neon-green/30 bg-neon-green/10 text-neon-green"
                    : f === "expense"
                      ? "border-neon-pink/30 bg-neon-pink/10 text-neon-pink"
                      : "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-secondary/50 text-muted-foreground hover:bg-secondary"
              )}
            >
              {f === "all" ? "Todos" : f === "income" ? "Ingresos" : "Gastos"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Ingresos</p>
          <p className="text-sm font-bold text-neon-green sm:text-lg">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Gastos</p>
          <p className="text-sm font-bold text-neon-pink sm:text-lg">{formatCurrency(totalExpense)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Balance</p>
          <p className={cn("text-sm font-bold sm:text-lg", totalIncome - totalExpense >= 0 ? "text-neon-cyan" : "text-neon-pink")}>
            {formatCurrency(totalIncome - totalExpense)}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center sm:p-12">
            <p className="text-sm text-muted-foreground">No hay transacciones este mes</p>
          </div>
        ) : (
          filtered.map((t) => (
            <div
              key={t.id}
              className="glass-card glass-card-hover rounded-xl p-3 transition-all duration-200 sm:px-4 sm:py-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10"
                  style={{ backgroundColor: `${t.category.color}15` }}
                >
                  {t.type === "income" ? (
                    <TrendingUp className="size-3.5 sm:size-4" style={{ color: t.category.color }} />
                  ) : (
                    <TrendingDown className="size-3.5 sm:size-4" style={{ color: t.category.color }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs font-medium text-foreground sm:text-sm">
                    {t.description || t.category.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground sm:text-xs">
                    {t.category.name} &middot; {formatDate(t.date)}
                  </p>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={cn(
                      "text-xs font-bold whitespace-nowrap sm:text-sm",
                      t.type === "income" ? "text-neon-green" : "text-neon-pink"
                    )}
                  >
                    {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                  </span>
                  <div className="hidden gap-1 sm:flex">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => { setEditing(t); setDialogOpen(true) }}
                      className="size-8 text-muted-foreground hover:text-primary"
                    >
                      <Pencil className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(t.id)}
                      className="size-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="mt-2 flex gap-2 sm:hidden">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setEditing(t); setDialogOpen(true) }}
                  className="flex-1 text-[10px] text-muted-foreground hover:text-primary"
                >
                  <Pencil className="size-3" />
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(t.id)}
                  className="flex-1 text-[10px] text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3" />
                  Eliminar
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <TransactionDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null) }}
        onSaved={load}
        transaction={editing}
      />
    </div>
  )
}
