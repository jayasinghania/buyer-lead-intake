// src/lib/auth.ts
import jwt from "jsonwebtoken";
import { prisma } from "./prisma";
import * as cookie from "cookie";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

export function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch {
    return null;
  }
}

export async function getCurrentUserFromReq(req: Request | { headers: { get: (k: string) => string | null }}) {
  const cookieHeader = (req as any).headers?.get?.("cookie") ?? "";
  const parsed = cookie.parse(cookieHeader || "");
  const token = parsed.token;

  if (!token) return null;
  const data = verifyToken(token);
  if (!data?.id) return null;

  // fetch fresh user from DB
  const user = await prisma.user.findUnique({ where: { id: data.id }});
  return user;
}