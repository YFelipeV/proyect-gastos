"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { registerAction } from "@/lib/auth-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)

    const result = await registerAction(formData)

    if (result.success) {
      router.push("/")
      router.refresh()
    } else {
      setError(result.error || "Error al registrar")
      setLoading(false)
    }
  }

  return (
    <div className="glass-card rounded-2xl p-8">
      <div className="mb-6 text-center">
        <h2 className="text-xl font-bold text-foreground">Crear cuenta</h2>
        <p className="mt-1 text-sm text-muted-foreground">Regístrate para empezar a gestionar tus finanzas</p>
      </div>
      <form action={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="name" className="text-muted-foreground">Nombre</Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Tu nombre"
            required
            className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-muted-foreground">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="tu@email.com"
            required
            className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="text-muted-foreground">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            required
            minLength={6}
            className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20"
          />
        </div>
        <Button
          type="submit"
          className="w-full font-semibold"
          disabled={loading}
        >
          {loading ? "Creando cuenta..." : "Crear cuenta"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  )
}
