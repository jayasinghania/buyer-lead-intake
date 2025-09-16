// src/app/buyers/page.tsx (server component)
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import BuyersTable from "@/components/BuyersTable";
import ImportExportUI from "@/components/ImportExportUI"; // Add this import

const PAGE_SIZE = 10;

interface BuyersPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  const pageParam = searchParams['page'] ?? '1';
  const cityParam = searchParams['city'];
  const propertyTypeParam = searchParams['propertyType'];
  const statusParam = searchParams['status'];
  const timelineParam = searchParams['timeline'];
  const queryParam = searchParams['q'];

  const page = Number(pageParam);
  const skip = (page - 1) * PAGE_SIZE;

  const where: any = {};
  if (cityParam) where.city = cityParam;
  if (propertyTypeParam) where.propertyType = propertyTypeParam;
  if (statusParam) where.status = statusParam;
  if (timelineParam) where.timeline = timelineParam;
  if (queryParam) {
    const q = Array.isArray(queryParam) ? queryParam[0] : queryParam;
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take: PAGE_SIZE,
      select: { id: true, fullName: true, phone: true, city: true, propertyType: true, budgetMin: true, budgetMax: true, timeline: true, status: true, updatedAt: true }
    }),
    prisma.buyer.count({ where }),
  ]);

  return (
    <main style={{padding:20}}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Buyers</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <ImportExportUI /> {/* Add the new component here */}
          <Link href="/buyers/new" style={{ padding: '8px 12px', background: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
            + Create Lead
          </Link>
        </div>
      </div>
      <BuyersTable items={items} total={total} page={page} pageSize={PAGE_SIZE} />
    </main>
  );
}