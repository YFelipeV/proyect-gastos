import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const body = await request.json()

  const transaction = await prisma.transaction.findFirst({ where: { id, userId: session.user.id } })
  if (!transaction) return NextResponse.json({ error: "No encontrada" }, { status: 404 })

  const updated = await prisma.transaction.update({
    where: { id },
    data: {
      categoryId: body.categoryId,
      type: body.type,
      amount: parseFloat(body.amount),
      description: body.description || null,
      date: new Date(body.date),
    },
    include: { category: true },
  })

  return NextResponse.json(updated)
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const { id } = await params
  const transaction = await prisma.transaction.findFirst({ where: { id, userId: session.user.id } })
  if (!transaction) return NextResponse.json({ error: "No encontrada" }, { status: 404 })

  await prisma.transaction.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
