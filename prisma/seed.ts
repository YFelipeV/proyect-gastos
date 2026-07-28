import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const EXPENSE_CATEGORIES = [
  { name: 'Comida', icon: 'utensils', color: '#ef4444' },
  { name: 'Transporte', icon: 'car', color: '#f97316' },
  { name: 'Vivienda', icon: 'home', color: '#eab308' },
  { name: 'Salud', icon: 'heart-pulse', color: '#22c55e' },
  { name: 'Entretenimiento', icon: 'gamepad-2', color: '#3b82f6' },
  { name: 'Educacion', icon: 'book-open', color: '#8b5cf6' },
  { name: 'Ropa', icon: 'shirt', color: '#ec4899' },
  { name: 'Servicios', icon: 'zap', color: '#f59e0b' },
  { name: 'Seguros', icon: 'shield', color: '#10b981' },
  { name: 'Otros', icon: 'more-horizontal', color: '#6b7280' },
]

const INCOME_CATEGORIES = [
  { name: 'Salario', icon: 'briefcase', color: '#22c55e' },
  { name: 'Freelance', icon: 'laptop', color: '#3b82f6' },
  { name: 'Inversiones', icon: 'trending-up', color: '#8b5cf6' },
  { name: 'Ventas', icon: 'shopping-bag', color: '#f59e0b' },
  { name: 'Otros Ingresos', icon: 'plus-circle', color: '#10b981' },
]

async function main() {
  const hashedPassword = await bcrypt.hash('123456', 10)

  const user = await prisma.user.upsert({
    where: { email: 'demo@finanzas.app' },
    update: {},
    create: {
      email: 'demo@finanzas.app',
      name: 'Usuario Demo',
      hashedPassword,
    },
  })

  for (const cat of EXPENSE_CATEGORIES) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: cat.name } },
      update: {},
      create: { ...cat, type: 'expense', userId: user.id },
    })
  }

  for (const cat of INCOME_CATEGORIES) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: cat.name } },
      update: {},
      create: { ...cat, type: 'income', userId: user.id },
    })
  }

  const expenseCats = await prisma.category.findMany({ where: { userId: user.id, type: 'expense' } })
  const incomeCats = await prisma.category.findMany({ where: { userId: user.id, type: 'income' } })

  const catMap = Object.fromEntries(expenseCats.concat(incomeCats).map(c => [c.name, c.id]))

  const transactions = [
    { type: 'income', amount: 4500, categoryId: catMap['Salario'], date: new Date('2026-01-05'), description: 'Salario enero' },
    { type: 'income', amount: 4500, categoryId: catMap['Salario'], date: new Date('2026-02-05'), description: 'Salario febrero' },
    { type: 'income', amount: 4500, categoryId: catMap['Salario'], date: new Date('2026-03-05'), description: 'Salario marzo' },
    { type: 'expense', amount: 1200, categoryId: catMap['Vivienda'], date: new Date('2026-01-03'), description: 'Renta enero' },
    { type: 'expense', amount: 1200, categoryId: catMap['Vivienda'], date: new Date('2026-02-03'), description: 'Renta febrero' },
    { type: 'expense', amount: 1200, categoryId: catMap['Vivienda'], date: new Date('2026-03-03'), description: 'Renta marzo' },
    { type: 'expense', amount: 350, categoryId: catMap['Comida'], date: new Date('2026-01-10'), description: 'Supermercado' },
    { type: 'expense', amount: 280, categoryId: catMap['Comida'], date: new Date('2026-02-12'), description: 'Supermercado' },
    { type: 'expense', amount: 400, categoryId: catMap['Comida'], date: new Date('2026-03-15'), description: 'Supermercado' },
    { type: 'expense', amount: 80, categoryId: catMap['Transporte'], date: new Date('2026-01-15'), description: 'Gasolina' },
    { type: 'expense', amount: 60, categoryId: catMap['Transporte'], date: new Date('2026-02-20'), description: 'Gasolina' },
    { type: 'expense', amount: 200, categoryId: catMap['Entretenimiento'], date: new Date('2026-01-20'), description: 'Cine y cena' },
    { type: 'expense', amount: 150, categoryId: catMap['Entretenimiento'], date: new Date('2026-03-22'), description: 'Concierto' },
    { type: 'expense', amount: 100, categoryId: catMap['Salud'], date: new Date('2026-02-10'), description: 'Consulta medica' },
    { type: 'income', amount: 500, categoryId: catMap['Freelance'], date: new Date('2026-01-25'), description: 'Proyecto web' },
    { type: 'income', amount: 800, categoryId: catMap['Freelance'], date: new Date('2026-03-28'), description: 'Proyecto diseno' },
  ]

  for (const t of transactions) {
    await prisma.transaction.create({ data: { ...t, userId: user.id } })
  }

  const recurringItems = [
    { name: 'Netflix', amount: 15.99, type: 'expense', frequency: 'monthly', categoryId: catMap['Entretenimiento'], startDate: new Date('2025-06-01') },
    { name: 'Spotify', amount: 9.99, type: 'expense', frequency: 'monthly', categoryId: catMap['Entretenimiento'], startDate: new Date('2025-08-01') },
    { name: 'Gimnasio', amount: 45, type: 'expense', frequency: 'monthly', categoryId: catMap['Salud'], startDate: new Date('2025-01-01') },
    { name: 'Salario Mensual', amount: 4500, type: 'income', frequency: 'monthly', categoryId: catMap['Salario'], startDate: new Date('2025-01-01') },
    { name: 'Seguro Auto', amount: 1200, type: 'expense', frequency: 'yearly', categoryId: catMap['Seguros'], startDate: new Date('2026-03-01') },
  ]

  for (const item of recurringItems) {
    await prisma.recurringItem.create({ data: { ...item, userId: user.id } })
  }

  console.log('Seed completed successfully!')
  console.log('  User: demo@finanzas.app / 123456')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
