import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const body = await request.json()

  const item = await prisma.recurringItem.findFirst({ where: { id, userId: session.user.id } })
  if (!item) return NextResponse.json({ error: "No encontrado" }, { status: 404 })

  const updated = await prisma.recurringItem.update({
    where: { id },
    data: {
      categoryId: body.categoryId,
      name: body.name,
      amount: parseFloat(body.amount),
      type: body.type,
      frequency: body.frequency,
      startDate: new Date(body.startDate),
      active: body.active,
    },
    include: { category: true },
  })

  return NextResponse.json(updated)
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const item = await prisma.recurringItem.findFirst({ where: { id, userId: session.user.id } })
  if (!item) return NextResponse.json({ error: "No encontrado" }, { status: 404 })

  await prisma.recurringItem.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
