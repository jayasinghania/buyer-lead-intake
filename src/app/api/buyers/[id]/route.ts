// src/app/api/buyers/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBuyerSchema } from "@/lib/validators/buyer";
import { getCurrentUserFromReq } from "@/lib/auth";
import { computeDiff } from "@/lib/diff"; // We'll create this next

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

  // Fetch the current record from the database
  const dbBuyer = await prisma.buyer.findUnique({ where: { id: params.id }});
  if (!dbBuyer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // 1. Ownership Check
  if (dbBuyer.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 2. Concurrency Check
  // The client must send the `updatedAt` value of the record they started editing
  const clientUpdatedAt = new Date(body.updatedAt);
  if (dbBuyer.updatedAt.getTime() !== clientUpdatedAt.getTime()) {
    return NextResponse.json({ error: "stale", message: "Record has been updated by another user." }, { status: 409 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Update the buyer record
      const updatedBuyer = await tx.buyer.update({
        where: { id: params.id },
        data: parsed.data,
      });
      
      // Compare the original and updated records to find changes
      const diff = computeDiff(dbBuyer, updatedBuyer);
      
      // If there were any changes, log them to the history table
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