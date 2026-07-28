"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981",
  "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#ec4899",
  "#38bdf8", "#f472b6", "#34d399",
]

interface CategoryDialogProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  category?: {
    id: string
    name: string
    type: string
    icon: string
    color: string
  } | null
}

export function CategoryDialog({ open, onClose, onSaved, category }: CategoryDialogProps) {
  const [name, setName] = useState(category?.name || "")
  const [type, setType] = useState(category?.type || "expense")
  const [color, setColor] = useState(category?.color || "#6b7280")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (category) {
      setName(category.name)
      setType(category.type)
      setColor(category.color)
    } else {
      setName("")
      setType("expense")
      setColor("#6b7280")
    }
  }, [category, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const url = category ? `/api/categories` : "/api/categories"
    const method = category ? "PUT" : "POST"

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category ? { id: category.id, name, type, color } : { name, type, color }),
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
            {category ? "Editar categoría" : "Nueva categoría"}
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
            <Label htmlFor="cat-name" className="text-muted-foreground">Nombre</Label>
            <Input
              id="cat-name"
              placeholder="Ej: Comida, Transporte..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={cn(
                "flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-all",
                type === "expense"
                  ? "border-neon-pink/30 bg-neon-pink/10 text-neon-pink"
                  : "border-border bg-secondary/50 text-muted-foreground"
              )}
            >
              Gasto
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={cn(
                "flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-all",
                type === "income"
                  ? "border-neon-green/30 bg-neon-green/10 text-neon-green"
                  : "border-border bg-secondary/50 text-muted-foreground"
              )}
            >
              Ingreso
            </button>
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground">Color</Label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "size-8 rounded-full transition-all",
                    color === c ? "ring-2 ring-offset-2 ring-offset-[rgba(15,23,42,0.6)]" : ""
                  )}
                  style={{
                    backgroundColor: c,
                    boxShadow: color === c ? `0 0 0 2px rgba(15,23,42,0.6), 0 0 0 4px ${c}` : undefined,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="flex-1 text-muted-foreground">
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 font-semibold"
              disabled={loading || !name}
            >
              {loading ? "Guardando..." : category ? "Actualizar" : "Crear"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
