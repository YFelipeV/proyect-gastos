"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface Category {
  id: string
  name: string
  icon: string
  color: string
  type: string
}

interface SubscriptionDialogProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  subscription?: {
    id: string
    categoryId: string
    name: string
    amount: number
    type: string
    frequency: string
    startDate: string
    active: boolean
  } | null
}

export function SubscriptionDialog({ open, onClose, onSaved, subscription }: SubscriptionDialogProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState(subscription?.name || "")
  const [amount, setAmount] = useState(subscription?.amount?.toString().replace(".", ",") || "")
  const [type, setType] = useState(subscription?.type || "expense")
  const [frequency, setFrequency] = useState(subscription?.frequency || "monthly")
  const [categoryId, setCategoryId] = useState(subscription?.categoryId || "")
  const [startDate, setStartDate] = useState(
    subscription?.startDate
      ? new Date(subscription.startDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      fetch("/api/categories")
        .then((r) => r.json())
        .then(setCategories)
    }
  }, [open])

  useEffect(() => {
    if (subscription) {
      setName(subscription.name)
      setAmount(subscription.amount.toString().replace(".", ","))
      setType(subscription.type)
      setFrequency(subscription.frequency)
      setCategoryId(subscription.categoryId)
      setStartDate(new Date(subscription.startDate).toISOString().split("T")[0])
    } else {
      setName("")
      setAmount("")
      setType("expense")
      setFrequency("monthly")
      setCategoryId("")
      setStartDate(new Date().toISOString().split("T")[0])
    }
  }, [subscription, open])

  const filteredCategories = categories.filter((c) => c.type === type)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const amountValue = amount.replace(/\./g, "").replace(",", ".")
    const parsedAmount = parseFloat(amountValue)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Ingresa un monto válido")
      setLoading(false)
      return
    }

    const url = subscription ? `/api/subscriptions/${subscription.id}` : "/api/subscriptions"
    const method = subscription ? "PUT" : "POST"

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, amount: parsedAmount, type, frequency, categoryId, startDate }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Error al guardar")
        setLoading(false)
        return
      }

      onSaved()
      onClose()
    } catch {
      setError("Error de conexión")
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-card relative z-10 mx-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground">
            {subscription ? "Editar suscripción" : "Nueva suscripción"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="sub-name" className="text-muted-foreground">Nombre</Label>
            <Input
              id="sub-name"
              placeholder="Ej: Netflix, Spotify..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setType("expense"); setCategoryId("") }}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all",
                type === "expense"
                  ? "border-neon-pink/30 bg-neon-pink/10 text-neon-pink"
                  : "border-border bg-secondary/50 text-muted-foreground hover:bg-secondary"
              )}
            >
              Gasto recurrente
            </button>
            <button
              type="button"
              onClick={() => { setType("income"); setCategoryId("") }}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all",
                type === "income"
                  ? "border-neon-green/30 bg-neon-green/10 text-neon-green"
                  : "border-border bg-secondary/50 text-muted-foreground hover:bg-secondary"
              )}
            >
              Ingreso recurrente
            </button>
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground">Categoría</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-medium transition-all",
                    categoryId === cat.id
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-secondary/50 text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <div className="size-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sub-amount" className="text-muted-foreground">Monto</Label>
              <Input
                id="sub-amount"
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9.,]/g, "")
                  setAmount(raw)
                }}
                required
                className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">Frecuencia</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFrequency("monthly")}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all",
                    frequency === "monthly"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-secondary/50 text-muted-foreground"
                  )}
                >
                  Mensual
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency("yearly")}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all",
                    frequency === "yearly"
                      ? "border-neon-purple/30 bg-neon-purple/10 text-neon-purple"
                      : "border-border bg-secondary/50 text-muted-foreground"
                  )}
                >
                  Anual
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sub-date" className="text-muted-foreground">Fecha de inicio</Label>
            <Input
              id="sub-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              className="bg-secondary/50 border-border text-foreground focus:border-primary focus:ring-primary/20"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="flex-1 text-muted-foreground">
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 font-semibold"
              disabled={loading || !categoryId}
            >
              {loading ? "Guardando..." : subscription ? "Actualizar" : "Crear"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
