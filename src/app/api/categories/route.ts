import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const categories = await prisma.category.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { transactions: true, recurringItems: true } } },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(categories)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const category = await prisma.category.create({
      data: {
        userId: session.user.id,
        name: body.name,
        type: body.type,
        icon: body.icon || "circle",
        color: body.color || "#6b7280",
      },
    })
    return NextResponse.json(category, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Error al crear categoría" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const category = await prisma.category.findFirst({ where: { id: body.id, userId: session.user.id } })
    if (!category) return NextResponse.json({ error: "No encontrada" }, { status: 404 })

    const updated = await prisma.category.update({
      where: { id: body.id },
      data: { name: body.name, icon: body.icon, color: body.color },
    })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: "Error al actualizar" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const category = await prisma.category.findFirst({ where: { id: body.id, userId: session.user.id } })
    if (!category) return NextResponse.json({ error: "No encontrada" }, { status: 404 })

    await prisma.category.delete({ where: { id: body.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Error al eliminar" }, { status: 500 })
  }
}
