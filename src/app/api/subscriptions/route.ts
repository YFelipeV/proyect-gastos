import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const items = await prisma.recurringItem.findMany({
    where: { userId: session.user.id },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(items)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const item = await prisma.recurringItem.create({
      data: {
        userId: session.user.id,
        categoryId: body.categoryId,
        name: body.name,
        amount: parseFloat(body.amount),
        type: body.type,
        frequency: body.frequency,
        startDate: new Date(body.startDate),
        active: body.active !== false,
      },
      include: { category: true },
    })
    return NextResponse.json(item, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Error al crear" }, { status: 500 })
  }
}
