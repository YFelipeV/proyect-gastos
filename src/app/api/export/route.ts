import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const url = new URL(request.url)
  const format = url.searchParams.get("format") || "csv"
  const year = parseInt(url.searchParams.get("year") || String(new Date().getFullYear()))

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: session.user.id,
      date: { gte: new Date(year, 0, 1), lt: new Date(year + 1, 0, 1) },
    },
    include: { category: true },
    orderBy: { date: "asc" },
  })

  if (format === "csv") {
    const header = "Fecha,Tipo,Categoria,Descripcion,Monto\n"
    const rows = transactions.map(t =>
      `${t.date.toISOString().split("T")[0]},${t.type === "income" ? "Ingreso" : "Gasto"},${t.category.name},${t.description || ""},${t.amount.toFixed(2)}`
    ).join("\n")

    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="transacciones_${year}.csv"`,
      },
    })
  }

  const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0)
  const totalExpenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0)

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>Reporte ${year}</title>
<style>
  body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
  h1 { color: #111; border-bottom: 2px solid #333; padding-bottom: 10px; }
  .summary { display: flex; gap: 20px; margin: 20px 0; }
  .card { padding: 15px; border-radius: 8px; flex: 1; }
  .card.income { background: #dcfce7; }
  .card.expense { background: #fee2e2; }
  .card.balance { background: #e0f2fe; }
  h2 { margin: 0 0 5px; font-size: 14px; color: #666; }
  .amount { font-size: 24px; font-weight: bold; margin: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #ddd; }
  th { background: #f5f5f5; }
</style></head>
<body>
<h1>Reporte Financiero ${year}</h1>
<div class="summary">
  <div class="card income"><h2>Ingresos</h2><p class="amount">$${totalIncome.toFixed(2)}</p></div>
  <div class="card expense"><h2>Gastos</h2><p class="amount">$${totalExpenses.toFixed(2)}</p></div>
  <div class="card balance"><h2>Balance</h2><p class="amount">$${(totalIncome - totalExpenses).toFixed(2)}</p></div>
</div>
<table>
<tr><th>Fecha</th><th>Tipo</th><th>Categoria</th><th>Descripcion</th><th>Monto</th></tr>
${transactions.map(t => `<tr>
  <td>${t.date.toISOString().split("T")[0]}</td>
  <td>${t.type === "income" ? "Ingreso" : "Gasto"}</td>
  <td>${t.category.name}</td>
  <td>${t.description || "-"}</td>
  <td style="color:${t.type === "income" ? "green" : "red"}; font-weight:bold">$${t.amount.toFixed(2)}</td>
</tr>`).join("")}
</table>
</body></html>`

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="reporte_${year}.html"`,
    },
  })
}