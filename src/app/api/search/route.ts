import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase().trim();
  if (!q) return NextResponse.json({ results: [] });

  const [expenses, incomes] = await Promise.all([
    prisma.expense.findMany({ where: { userId: user.id } }),
    prisma.income.findMany({ where: { userId: user.id } }),
  ]);

  type WithTitleDesc = { id: string; title: string; description: string | null; amount: unknown; date: Date };
  const results = [
    ...expenses
      .filter((e: WithTitleDesc) => [e.title, e.description].filter(Boolean).some((t) => (t as string).toLowerCase().includes(q)))
      .map((e: WithTitleDesc) => ({ type: "expense" as const, id: e.id, title: e.title, amount: Number(e.amount), date: e.date })),
    ...incomes
      .filter((i: WithTitleDesc) => [i.title, i.description].filter(Boolean).some((t) => (t as string).toLowerCase().includes(q)))
      .map((i: WithTitleDesc) => ({ type: "income" as const, id: i.id, title: i.title, amount: Number(i.amount), date: i.date })),
  ];

  return NextResponse.json({ results });
}


