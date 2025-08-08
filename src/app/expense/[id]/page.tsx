import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function ExpenseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const expense = await prisma.expense.findUnique({ where: { id }, include: { category: true, receipt: true } });
  if (!expense) return notFound();
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">{expense.title}</h1>
      <div className="text-neutral-600 dark:text-neutral-300">₹{Number(expense.amount).toFixed(2)} • {new Date(expense.date).toDateString()}</div>
      {expense.description && <p>{expense.description}</p>}
      {expense.receipt?.url && (
        <a className="underline" href={expense.receipt.url} target="_blank">View receipt</a>
      )}
    </div>
  );
}


