import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hash } from "bcryptjs";

export async function POST() {
  // Creates an admin user if missing
  const email = "admin@example.com";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: "Admin",
        email,
        password: await hash("password", 10),
        role: "ADMIN",
      },
    });
  }
  return NextResponse.json({ ok: true });
}


