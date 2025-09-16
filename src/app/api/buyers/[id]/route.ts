// src/app/api/buyers/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBuyerSchema } from "@/lib/validators/buyer";
import { getCurrentUserFromReq } from "@/lib/auth";
import { computeDiff } from "@/lib/diff";

// --- START OF PUT FUNCTION ---
export async function PUT(req: Request, { params }: { params: { id: string }}) {
  const user = await getCurrentUserFromReq(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createBuyerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const dbBuyer = await prisma.buyer.findUnique({ where: { id: params.id }});
  if (!dbBuyer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (dbBuyer.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const clientUpdatedAt = new Date(body.updatedAt);
  if (dbBuyer.updatedAt.getTime() !== clientUpdatedAt.getTime()) {
    return NextResponse.json({ error: "stale", message: "Record has been updated by another user." }, { status: 409 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updatedBuyer = await tx.buyer.update({
        where: { id: params.id },
        data: parsed.data,
      });
      
      const diff = computeDiff(dbBuyer, updatedBuyer);
      
      if (Object.keys(diff).length > 0) {
        await tx.buyerHistory.create({
          data: { buyerId: params.id, changedBy: user.id, diff }
        });
      }
      return updatedBuyer;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}
// --- END OF PUT FUNCTION ---


// --- START OF DELETE FUNCTION ---
export async function DELETE(req: Request, { params }: { params: { id: string }}) {
  const user = await getCurrentUserFromReq(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dbBuyer = await prisma.buyer.findUnique({ where: { id: params.id }});
  if (!dbBuyer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (dbBuyer.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.$transaction([
      prisma.buyerHistory.deleteMany({ where: { buyerId: params.id }}),
      prisma.buyer.delete({ where: { id: params.id }})
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}
// --- END OF DELETE FUNCTION ---