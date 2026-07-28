import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const url = new URL(request.url)
  const month = parseInt(url.searchParams.get("month") || String(new Date().getMonth()))
  const year = parseInt(url.searchParams.get("year") || String(new Date().getFullYear()))
  const type = url.searchParams.get("type")

  const where: Record<string, unknown> = {
    userId: session.user.id,
    date: {
      gte: new Date(year, month, 1),
      lt: new Date(year, month + 1, 1),
    },
  }
  if (type) where.type = type

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  })

  return NextResponse.json(transactions)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const transaction = await prisma.transaction.create({
      data: {
        userId: session.user.id,
        categoryId: body.categoryId,
        type: body.type,
        amount: parseFloat(body.amount),
        description: body.description || null,
        date: new Date(body.date),
      },
      include: { category: true },
    })
    return NextResponse.json(transaction, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Error al crear transacción" }, { status: 500 })
  }
}
