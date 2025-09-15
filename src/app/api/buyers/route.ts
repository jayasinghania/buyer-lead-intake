// src/app/api/buyers/route.ts
import { NextResponse } from "next/server";
import { createBuyerSchema } from "@/lib/validators/buyer";
import { prisma } from "@/lib/prisma";
import { getCurrentUserFromReq } from "@/lib/auth";
import { tooManyRequests } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const user = await getCurrentUserFromReq(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (tooManyRequests(user.id)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json();
  const parsed = createBuyerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const b = await tx.buyer.create({
        data: {
          ...parsed.data,
          ownerId: user.id,
        }
      });
      await tx.buyerHistory.create({
        data: {
          buyerId: b.id,
          changedBy: user.id,
          diff: { created: true, data: parsed.data }
        }
      });
      return b;
    });
    return NextResponse.json(created);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}