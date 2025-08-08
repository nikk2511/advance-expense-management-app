import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const me = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (me?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json();
  const role = body?.role as "USER" | "ADMIN";
  if (!role) return NextResponse.json({ error: "Missing role" }, { status: 400 });
  const user = await prisma.user.update({ where: { id }, data: { role } });
  return NextResponse.json({ user: { id: user.id, role: user.role } });
}


