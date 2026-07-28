"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2, Tag } from "lucide-react"
import { CategoryDialog } from "@/components/categories/category-dialog"
import { cn } from "@/lib/utils"

interface Category {
  id: string
  name: string
  type: string
  icon: string
  color: string
  _count: {
    transactions: number
    recurringItems: number
  }
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  function load() {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = categories.filter((c) => filter === "all" || c.type === filter)

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta categoría? Las transacciones asociadas podrían afectarse.")) return
    await fetch("/api/categories", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    })
    load()
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Categorías</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">Organiza tus transacciones por categorías</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setDialogOpen(true) }}
          className="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Nueva categoría
        </Button>
      </div>

      <div className="neon-line" />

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
            {f === "all" ? "Todas" : f === "income" ? "Ingresos" : "Gastos"}
          </button>
        ))}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="glass-card col-span-full rounded-2xl p-8 text-center sm:p-12">
            <Tag className="mx-auto mb-3 size-6 text-muted-foreground/30 sm:size-8" />
            <p className="text-sm text-muted-foreground">No hay categorías</p>
          </div>
        ) : (
          filtered.map((cat) => (
            <div
              key={cat.id}
              className="glass-card glass-card-hover group flex items-center gap-3 rounded-xl p-3 transition-all duration-200 sm:px-4 sm:py-3"
            >
              <div
                className="flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10"
                style={{ backgroundColor: `${cat.color}15` }}
              >
                <div className="size-3.5 rounded-full sm:size-4" style={{ backgroundColor: cat.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <p className="truncate text-xs font-medium text-foreground sm:text-sm">{cat.name}</p>
                  <span
                    className={cn(
                      "rounded px-1 py-0.5 text-[8px] font-medium sm:text-[10px]",
                      cat.type === "income"
                        ? "bg-neon-green/10 text-neon-green"
                        : "bg-neon-pink/10 text-neon-pink"
                    )}
                  >
                    {cat.type === "income" ? "Ingreso" : "Gasto"}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground sm:text-xs">
                  {cat._count.transactions} transacciones &middot; {cat._count.recurringItems} recurrentes
                </p>
              </div>
              <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 sm:transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => { setEditing(cat); setDialogOpen(true) }}
                  className="size-8 text-muted-foreground hover:text-primary"
                >
                  <Pencil className="size-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(cat.id)}
                  className="size-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <CategoryDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null) }}
        onSaved={load}
        category={editing}
      />
    </div>
  )
}
