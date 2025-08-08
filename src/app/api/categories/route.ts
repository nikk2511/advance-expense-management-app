import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const DEFAULTS = {
  EXPENSE: [
    { name: "Food", color: "#22c55e" },
    { name: "Transport", color: "#3b82f6" },
    { name: "Rent", color: "#ef4444" },
    { name: "Utilities", color: "#f59e0b" },
    { name: "Entertainment", color: "#a855f7" },
    { name: "Healthcare", color: "#06b6d4" },
    { name: "Shopping", color: "#ec4899" },
    { name: "Other", color: "#64748b" },
  ],
  INCOME: [
    { name: "Salary", color: "#84cc16" },
    { name: "Bonus", color: "#14b8a6" },
    { name: "Investment", color: "#f97316" },
    { name: "Other", color: "#64748b" },
  ],
} as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Seed defaults if none
  const existing = await prisma.category.findMany({ where: { userId: user.id } });
  if (existing.length === 0) {
    await prisma.$transaction([
      prisma.category.createMany({ data: DEFAULTS.EXPENSE.map((c) => ({ ...c, type: "EXPENSE", userId: user.id })) }),
      prisma.category.createMany({ data: DEFAULTS.INCOME.map((c) => ({ ...c, type: "INCOME", userId: user.id })) }),
    ]);
  }

  const categories = await prisma.category.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } });
  return NextResponse.json({ categories });
}


