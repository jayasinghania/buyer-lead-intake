// src/app/buyers/page.tsx (server component)
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import BuyersTable from "@/components/BuyersTable";

const PAGE_SIZE = 10;

// Define the type for the props to ensure type safety
interface BuyersPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  // Destructure each parameter we might use from searchParams
  const pageParam = searchParams['page'] ?? '1';
  const cityParam = searchParams['city'];
  const propertyTypeParam = searchParams['propertyType'];
  const statusParam = searchParams['status'];
  const timelineParam = searchParams['timeline'];
  const queryParam = searchParams['q'];

  const page = Number(pageParam);
  const skip = (page - 1) * PAGE_SIZE;

  // Build the 'where' clause for the Prisma query using the destructured variables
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

  // Fetch a page of buyers and the total count in parallel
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
        <Link href="/buyers/new" style={{ padding: '8px 12px', background: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
          + Create Lead
        </Link>
      </div>
      <BuyersTable items={items} total={total} page={page} pageSize={PAGE_SIZE} />
    </main>
  );
}