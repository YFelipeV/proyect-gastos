"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { logoutAction } from "@/lib/auth-actions"
import {
  LayoutDashboard,
  ArrowLeftRight,
  Repeat,
  Tag,
  BarChart3,
  LogOut,
  DollarSign,
  Menu,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transacciones", icon: ArrowLeftRight },
  { href: "/subscriptions", label: "Suscripciones", icon: Repeat },
  { href: "/categories", label: "Categorías", icon: Tag },
  { href: "/analytics", label: "Análisis", icon: BarChart3 },
]

export function MobileHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <>
      <header className="flex items-center border-b border-border bg-sidebar/80 backdrop-blur-xl px-4 py-3 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen(!open)}
          className="text-muted-foreground hover:text-foreground"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
        <div className="ml-3 flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <DollarSign className="size-3.5" />
          </div>
          <span className="font-bold tracking-tight">Finanzas</span>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 bg-sidebar border-r border-border shadow-2xl shadow-black/40">
            <div className="flex items-center gap-3 border-b border-border px-5 py-5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <DollarSign className="size-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">Finanzas</span>
            </div>
            <nav className="space-y-1 px-3 py-4">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="absolute bottom-0 w-full border-t border-border px-3 py-4">
              <form action={logoutAction}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="size-4" />
                  Cerrar sesión
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
