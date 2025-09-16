// src/app/api/buyers/import/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Papa from "papaparse";
import { getCurrentUserFromReq } from "@/lib/auth";
import { createBuyerSchema } from "@/lib/validators/buyer";

export async function POST(req: Request) {
  const user = await getCurrentUserFromReq(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file") as any;
  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  const text = await file.text();

  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  const rows: any[] = parsed.data;
  if (rows.length > 200) {
    return NextResponse.json({ error: "Max 200 rows allowed per import" }, { status: 400 });
  }

  const errors: any[] = [];
  const validRows: any[] = [];

  rows.forEach((row, i) => {
    const normalized = normalizeCsvRow(row);
    const validationResult = createBuyerSchema.safeParse(normalized);
    if (!validationResult.success) {
      errors.push({ row: i + 2, errors: validationResult.error.flatten() }); // +2 to account for header and 0-index
    } else {
      validRows.push(validationResult.data);
    }
  });

  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    // Use a transaction to ensure all rows are created or none are
    await prisma.$transaction(
      validRows.map(data => prisma.buyer.create({ data: { ...data, ownerId: user.id } }))
    );
    return NextResponse.json({ inserted: validRows.length });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "A database error occurred during import." }, { status: 500 });
  }
}

// Helper function to clean up and map CSV data to our schema
function normalizeCsvRow(r: any) {
  return {
    fullName: r.fullName?.trim(),
    email: r.email?.trim() || undefined,
    phone: r.phone?.trim(),
    city: r.city,
    propertyType: r.propertyType,
    bhk: r.bhk || undefined,
    purpose: r.purpose,
    budgetMin: r.budgetMin ? Number(r.budgetMin) : undefined,
    budgetMax: r.budgetMax ? Number(r.budgetMax) : undefined,
    timeline: r.timeline,
    source: r.source === "Walk-in" ? "Walk_in" : r.source, // Handle special enum value
    notes: r.notes || undefined,
    tags: r.tags ? String(r.tags).split(",").map((s:string)=>s.trim()).filter(Boolean) : [],
    status: r.status || 'New' // Default to 'New' if not provided
  };
}