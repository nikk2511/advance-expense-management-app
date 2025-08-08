import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { IncomeSchema } from "@/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const json = await request.json();
  const parsed = IncomeSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { amount, categoryId, date, description, isRecurring, recurrenceInterval, title } = parsed.data;
  const updated = await prisma.income.update({
    where: { id, userId: user.id },
    data: { title, description: description ?? undefined, amount, date: new Date(date), isRecurring, recurrenceInterval, categoryId: categoryId ?? undefined },
  });
  return NextResponse.json({ income: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await prisma.income.delete({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
}


