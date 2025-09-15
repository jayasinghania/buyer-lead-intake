// src/app/api/auth/demo/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json();
  const email = body.email ?? `demo+${Math.random().toString(36).slice(2, 8)}@example.com`;
  const name = body.name ?? email.split("@")[0];

  // upsert demo user
  const user = await prisma.user.upsert({
    where: { email },
    update: { name },
    create: { email, name },
  });

  const token = signToken({ id: user.id, email: user.email });

  const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name }});
  res.headers.set("Set-Cookie", `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`);
  return res;
}