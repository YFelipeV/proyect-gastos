import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const url = new URL(request.url)
  const year = parseInt(url.searchParams.get("year") || String(new Date().getFullYear()))

  const monthlySummaries = []

  for (let month = 0; month < 12; month++) {
    const startDate = new Date(year, month, 1)
    const endDate = new Date(year, month + 1, 1)

    const transactions = await prisma.transaction.findMany({
      where: {
        userId: session.user.id,
        date: { gte: startDate, lt: endDate },
      },
    })

    const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
    const expenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)

    monthlySummaries.push({ month, year, income, expenses, balance: income - expenses })
  }

  const yearTransactions = await prisma.transaction.findMany({
    where: {
      userId: session.user.id,
      date: { gte: new Date(year, 0, 1), lt: new Date(year + 1, 0, 1) },
    },
    include: { category: true },
  })

  const totalIncome = yearTransactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = yearTransactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)

  const expensesByCat: Record<string, { name: string; amount: number; color: string }> = {}
  yearTransactions
    .filter(t => t.type === "expense")
    .forEach(t => {
      const key = t.category.name
      if (!expensesByCat[key]) expensesByCat[key] = { name: key, amount: 0, color: t.category.color }
      expensesByCat[key].amount += t.amount
    })

  const totalExpensesAmount = Object.values(expensesByCat).reduce((sum, c) => sum + c.amount, 0)
  const topCategories = Object.values(expensesByCat)
    .map(c => ({ ...c, percentage: totalExpensesAmount > 0 ? (c.amount / totalExpensesAmount) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount)

  const recurringItems = await prisma.recurringItem.findMany({
    where: { userId: session.user.id, active: true },
  })

  const subscriptionTotal = recurringItems
    .filter(i => i.type === "expense")
    .reduce((sum, i) => {
      return sum + (i.frequency === "monthly" ? i.amount * 12 : i.amount)
    }, 0)

  const recurringIncomeTotal = recurringItems
    .filter(i => i.type === "income")
    .reduce((sum, i) => {
      return sum + (i.frequency === "monthly" ? i.amount * 12 : i.amount)
    }, 0)

  return NextResponse.json({
    monthlySummaries,
    totalIncome,
    totalExpenses,
    totalBalance: totalIncome - totalExpenses,
    topCategories,
    subscriptionTotal,
    recurringIncomeTotal,
  })
}
