// src/app/api/buyers/export/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Papa from "papaparse";

export async function GET(req: Request) {
  const url = new URL(req.url);
  
  // Build the 'where' clause from URL search parameters to filter the export
  const where: any = {};
  if (url.searchParams.get('city')) where.city = url.searchParams.get('city');
  if (url.searchParams.get('propertyType')) where.propertyType = url.searchParams.get('propertyType');
  if (url.searchParams.get('status')) where.status = url.search_params.get('status');
  if (url.searchParams.get('timeline')) where.timeline = url.search_params.get('timeline');
  if (url.searchParams.get('q')) {
    const q = url.searchParams.get('q')!;
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
    ];
  }

  const buyers = await prisma.buyer.findMany({ where, orderBy: { updatedAt: "desc" } });

  // Map database data to a clean CSV format
  const csvData = buyers.map(b => ({
    fullName: b.fullName,
    email: b.email ?? "",
    phone: b.phone,
    city: b.city,
    propertyType: b.propertyType,
    bhk: b.bhk ?? "",
    purpose: b.purpose,
    budgetMin: b.budgetMin ?? "",
    budgetMax: b.budgetMax ?? "",
    timeline: b.timeline,
    source: b.source === "Walk_in" ? "Walk-in" : b.source,
    notes: b.notes ?? "",
    tags: (b.tags || []).join(","),
    status: b.status
  }));

  const csv = Papa.unparse(csvData, { header: true });

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="buyers-export.csv"`
    }
  });
}