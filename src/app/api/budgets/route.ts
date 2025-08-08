import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BudgetSchema } from "@/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const budgets = await prisma.budget.findMany({ where: { userId: user.id }, include: { category: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ budgets });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const json = await request.json();
  const parsed = BudgetSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { amount, categoryId, startDate, period, alertThresholdPercent } = parsed.data;
  const budget = await prisma.budget.create({
    data: { userId: user.id, amount, startDate: new Date(startDate), period, categoryId: categoryId ?? undefined, alertThresholdPercent },
  });
  return NextResponse.json({ budget });
}


