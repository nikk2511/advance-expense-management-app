import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ExpenseSchema } from "@/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const expenses = await prisma.expense.findMany({ where: { userId: user.id }, orderBy: { date: "desc" }, include: { category: true } });
  return NextResponse.json({ expenses });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const parsed = ExpenseSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { amount, categoryId, date, description, paymentMethod, title } = parsed.data;

  const expense = await prisma.expense.create({
    data: {
      userId: user.id,
      title,
      description: description ?? undefined,
      amount,
      date: new Date(date),
      paymentMethod,
      categoryId: categoryId ?? undefined,
    },
  });
  return NextResponse.json({ expense });
}


