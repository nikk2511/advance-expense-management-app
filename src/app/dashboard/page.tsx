import { prisma } from "@/lib/prisma";
import ExpenseTrends from "@/components/charts/ExpenseTrends";
import CategoryPie from "@/components/charts/CategoryPie";
import BudgetProgress from "@/components/BudgetProgress";
import { startOfMonth, eachDayOfInterval, format } from "date-fns";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return <div>Please login to view dashboard.</div>;
  }
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return <div>Unauthorized</div>;

  const start = startOfMonth(new Date());
  const days = eachDayOfInterval({ start, end: new Date() });

  const [expenses, incomes, categories] = await Promise.all([
    prisma.expense.findMany({ where: { userId: user.id } }),
    prisma.income.findMany({ where: { userId: user.id } }),
    prisma.category.findMany({ where: { userId: user.id } }),
  ]);

  type ExpenseRec = { date: Date; amount: unknown; categoryId: string | null };
  const expensesByDay = days.map((d) => {
    const total = (expenses as ExpenseRec[])
      .filter((e) => new Date(e.date).toDateString() === d.toDateString())
      .reduce((s: number, e: ExpenseRec) => s + Number(e.amount), 0);
    return total;
  });

  type CategoryRec = { id: string; name: string; type: string; color: string | null };
  const categoryTotals = (categories as CategoryRec[])
    .filter((c) => c.type === "EXPENSE")
    .map((c) => ({
      label: c.name,
      value: (expenses as ExpenseRec[]).filter((e) => e.categoryId === c.id).reduce((s: number, e: ExpenseRec) => s + Number(e.amount), 0),
      color: c.color ?? undefined,
    }))
    .filter((s) => s.value > 0);

  const totalExpense = (expenses as ExpenseRec[]).reduce((sum: number, e: ExpenseRec) => sum + Number(e.amount), 0);
  type IncomeRec = { amount: unknown };
  const totalIncome = (incomes as IncomeRec[]).reduce((sum: number, i: IncomeRec) => sum + Number(i.amount), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">
          <div className="text-sm text-neutral-500">Total Income</div>
          <div className="text-2xl font-semibold">₹{totalIncome.toFixed(2)}</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-sm text-neutral-500">Total Expense</div>
          <div className="text-2xl font-semibold">₹{totalExpense.toFixed(2)}</div>
        </div>
        <div className={`rounded-lg border p-4 ${totalIncome - totalExpense < 0 ? "border-red-400" : ""}`}>
          <div className="text-sm text-neutral-500">Net</div>
          <div className="text-2xl font-semibold">₹{(totalIncome - totalExpense).toFixed(2)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-lg border p-4 lg:col-span-2">
          <h2 className="font-medium mb-2">This Month</h2>
          <ExpenseTrends labels={days.map((d) => format(d, "dd MMM"))} dataPoints={expensesByDay} />
        </div>
        <div className="rounded-lg border p-4">
          <h2 className="font-medium mb-2">Top Categories</h2>
          <CategoryPie slices={categoryTotals} />
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <h2 className="font-medium mb-2">Budget Progress</h2>
        <BudgetProgress userId={user.id} />
      </div>
    </div>
  );
}


