import { prisma } from "@/lib/prisma";

type Props = { userId: string };

type BudgetRec = { id: string; amount: unknown; categoryId: string | null; period: string; category: { name: string | null } | null };
type ExpenseRec = { amount: unknown; categoryId: string | null };

export default async function BudgetProgress({ userId }: Props) {
  const budgets = (await prisma.budget.findMany({ where: { userId }, include: { category: true } })) as BudgetRec[];
  const expenses = (await prisma.expense.findMany({ where: { userId } })) as ExpenseRec[];
  if (budgets.length === 0) return null;

  return (
    <div className="space-y-3">
      {budgets.map((b: BudgetRec) => {
        const spent = expenses
          .filter((e: ExpenseRec) => (b.categoryId ? e.categoryId === b.categoryId : true))
          .reduce((s: number, e: ExpenseRec) => s + Number(e.amount), 0);
        const ratio = Math.min(spent / Number(b.amount), 1);
        const color = ratio < 0.6 ? "bg-green-500" : ratio < 0.9 ? "bg-yellow-500" : "bg-red-500";
        return (
          <div key={b.id} className="border rounded-md p-3">
            <div className="flex items-center justify-between text-sm mb-2">
              <div>
                <span className="font-medium">{(b.category?.name ?? "All categories") as string}</span>
                <span className="ml-2 text-neutral-500">{b.period}</span>
              </div>
              <div>
                ₹{spent.toFixed(2)} / ₹{Number(b.amount).toFixed(2)}
              </div>
            </div>
            <div className="h-2 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div className={`h-full ${color}`} style={{ width: `${ratio * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}


