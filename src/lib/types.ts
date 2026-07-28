export interface TransactionWithCategory {
  id: string
  userId: string
  categoryId: string
  type: "income" | "expense"
  amount: number
  description: string | null
  date: Date
  createdAt: Date
  category: {
    id: string
    name: string
    icon: string
    color: string
  }
}

export interface RecurringItemWithCategory {
  id: string
  userId: string
  categoryId: string
  name: string
  amount: number
  type: "income" | "expense"
  frequency: "monthly" | "yearly"
  startDate: Date
  active: boolean
  createdAt: Date
  category: {
    id: string
    name: string
    icon: string
    color: string
  }
}

export interface CategoryWithCount {
  id: string
  name: string
  icon: string
  color: string
  type: "income" | "expense"
  _count: {
    transactions: number
    recurringItems: number
  }
}

export interface MonthlySummary {
  month: number
  year: number
  income: number
  expenses: number
  balance: number
}

export interface YearlyAnalytics {
  monthlySummaries: MonthlySummary[]
  totalIncome: number
  totalExpenses: number
  totalBalance: number
  topCategories: { name: string; amount: number; color: string; percentage: number }[]
  subscriptionTotal: number
  recurringIncomeTotal: number
}
