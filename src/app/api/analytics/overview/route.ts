import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [expenses, incomes] = await Promise.all([
    prisma.expense.findMany({ where: { userId: user.id } }),
    prisma.income.findMany({ where: { userId: user.id } }),
  ]);

  type WithAmount = { amount: unknown };
  const totalExpense = expenses.reduce((sum: number, e: WithAmount) => sum + Number((e as WithAmount).amount), 0);
  const totalIncome = incomes.reduce((sum: number, i: WithAmount) => sum + Number((i as WithAmount).amount), 0);

  return NextResponse.json({ totalExpense, totalIncome });
}


