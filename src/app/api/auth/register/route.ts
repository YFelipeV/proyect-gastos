import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña requeridos" }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: "El email ya está registrado" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { email, name, hashedPassword },
    })

    const defaultExpenseCategories = [
      { name: "Comida", icon: "utensils", color: "#ef4444" },
      { name: "Transporte", icon: "car", color: "#f97316" },
      { name: "Vivienda", icon: "home", color: "#eab308" },
      { name: "Salud", icon: "heart-pulse", color: "#22c55e" },
      { name: "Entretenimiento", icon: "gamepad-2", color: "#3b82f6" },
      { name: "Educación", icon: "book-open", color: "#8b5cf6" },
      { name: "Ropa", icon: "shirt", color: "#ec4899" },
      { name: "Servicios", icon: "zap", color: "#f59e0b" },
      { name: "Seguros", icon: "shield", color: "#10b981" },
      { name: "Otros", icon: "more-horizontal", color: "#6b7280" },
    ]

    const defaultIncomeCategories = [
      { name: "Salario", icon: "briefcase", color: "#22c55e" },
      { name: "Freelance", icon: "laptop", color: "#3b82f6" },
      { name: "Inversiones", icon: "trending-up", color: "#8b5cf6" },
      { name: "Ventas", icon: "shopping-bag", color: "#f59e0b" },
      { name: "Otros Ingresos", icon: "plus-circle", color: "#10b981" },
    ]

    for (const cat of defaultExpenseCategories) {
      await prisma.category.create({ data: { ...cat, type: "expense", userId: user.id } })
    }
    for (const cat of defaultIncomeCategories) {
      await prisma.category.create({ data: { ...cat, type: "income", userId: user.id } })
    }

    return NextResponse.json({ success: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Error al registrar" }, { status: 500 })
  }
}
