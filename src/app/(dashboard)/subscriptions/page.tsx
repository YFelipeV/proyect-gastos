"use client"

import { useEffect, useState } from "react"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2, Pause, Play, Repeat } from "lucide-react"
import { SubscriptionDialog } from "@/components/subscriptions/subscription-dialog"
import { cn } from "@/lib/utils"

interface Subscription {
  id: string
  name: string
  amount: number
  type: string
  frequency: string
  startDate: string
  active: boolean
  category: {
    id: string
    name: string
    icon: string
    color: string
  }
}

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Subscription | null>(null)

  function load() {
    fetch("/api/subscriptions")
      .then((r) => r.json())
      .then(setSubscriptions)
  }

  useEffect(() => {
    load()
  }, [])

  const active = subscriptions.filter((s) => s.active)
  const totalMonthlyExpense = active
    .filter((s) => s.type === "expense")
    .reduce((sum, s) => sum + (s.frequency === "monthly" ? s.amount : s.amount / 12), 0)

  const totalMonthlyIncome = active
    .filter((s) => s.type === "income")
    .reduce((sum, s) => sum + (s.frequency === "monthly" ? s.amount : s.amount / 12), 0)

  const totalYearlyExpense = active
    .filter((s) => s.type === "expense")
    .reduce((sum, s) => sum + (s.frequency === "monthly" ? s.amount * 12 : s.amount), 0)

  async function handleToggle(sub: Subscription) {
    await fetch(`/api/subscriptions/${sub.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...sub, active: !sub.active }),
    })
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta suscripción?")) return
    await fetch(`/api/subscriptions/${id}`, { method: "DELETE" })
    load()
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Suscripciones</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">Gestiona tus gastos e ingresos recurrentes</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setDialogOpen(true) }}
          className="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Nueva suscripción
        </Button>
      </div>

      <div className="neon-line" />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Gastos/mes</p>
          <p className="text-sm font-bold text-neon-pink sm:text-lg">{formatCurrency(totalMonthlyExpense)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Ingresos/mes</p>
          <p className="text-sm font-bold text-neon-green sm:text-lg">{formatCurrency(totalMonthlyIncome)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Gastos/año</p>
          <p className="text-sm font-bold text-neon-purple sm:text-lg">{formatCurrency(totalYearlyExpense)}</p>
        </div>
        <div className="glass-card rounded-lg p-2.5 sm:rounded-xl sm:p-4">
          <p className="text-[10px] text-muted-foreground sm:text-xs">Activas</p>
          <p className="text-sm font-bold text-primary sm:text-lg">{active.length}</p>
        </div>
      </div>

      <div className="space-y-2">
        {subscriptions.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center sm:p-12">
            <Repeat className="mx-auto mb-3 size-6 text-muted-foreground/30 sm:size-8" />
            <p className="text-sm text-muted-foreground">No hay suscripciones registradas</p>
          </div>
        ) : (
          subscriptions.map((s) => (
            <div
              key={s.id}
              className={cn(
                "glass-card glass-card-hover rounded-xl p-3 transition-all duration-200 sm:px-4 sm:py-3",
                !s.active && "opacity-50"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10"
                  style={{ backgroundColor: `${s.category.color}15` }}
                >
                  <Repeat className="size-3.5 sm:size-4" style={{ color: s.category.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <p className="truncate text-xs font-medium text-foreground sm:text-sm">{s.name}</p>
                    {!s.active && (
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[8px] text-muted-foreground sm:text-[10px]">
                        Pausada
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground sm:text-xs">
                    {s.category.name} &middot; {s.frequency === "monthly" ? "Mensual" : "Anual"} &middot; {formatDate(s.startDate)}
                  </p>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={cn(
                      "text-xs font-bold whitespace-nowrap sm:text-sm",
                      s.type === "income" ? "text-neon-green" : "text-neon-pink"
                    )}
                  >
                    {s.type === "income" ? "+" : "-"}{formatCurrency(s.amount)}
                    <span className="text-[9px] text-muted-foreground sm:text-[10px]">/{s.frequency === "monthly" ? "mes" : "año"}</span>
                  </span>
                  <div className="hidden gap-1 sm:flex">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggle(s)}
                      className="size-8 text-muted-foreground hover:text-primary"
                    >
                      {s.active ? <Pause className="size-3" /> : <Play className="size-3" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => { setEditing(s); setDialogOpen(true) }}
                      className="size-8 text-muted-foreground hover:text-primary"
                    >
                      <Pencil className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(s.id)}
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
                  onClick={() => handleToggle(s)}
                  className="flex-1 text-[10px] text-muted-foreground hover:text-primary"
                >
                  {s.active ? <Pause className="size-3" /> : <Play className="size-3" />}
                  {s.active ? "Pausar" : "Reanudar"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setEditing(s); setDialogOpen(true) }}
                  className="flex-1 text-[10px] text-muted-foreground hover:text-primary"
                >
                  <Pencil className="size-3" />
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(s.id)}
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

      <SubscriptionDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null) }}
        onSaved={load}
        subscription={editing ? { ...editing, categoryId: editing.category.id, startDate: editing.startDate } : null}
      />
    </div>
  )
}
