import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { IncomeSchema } from "@/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const incomes = await prisma.income.findMany({ where: { userId: user.id }, orderBy: { date: "desc" }, include: { category: true } });
  return NextResponse.json({ incomes });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const json = await request.json();
  const parsed = IncomeSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { amount, categoryId, date, description, isRecurring, recurrenceInterval, title } = parsed.data;
  const income = await prisma.income.create({
    data: {
      userId: user.id,
      title,
      description: description ?? undefined,
      amount,
      date: new Date(date),
      isRecurring,
      recurrenceInterval,
      categoryId: categoryId ?? undefined,
    },
  });
  return NextResponse.json({ income });
}


