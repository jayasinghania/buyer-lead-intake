// src/app/buyers/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import EditBuyerForm from "@/components/EditBuyerForm"; // We'll create this next

export default async function BuyerPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const buyer = await prisma.buyer.findUnique({ where: { id }});
  
  if (!buyer) {
    return <div style={{padding:20}}>Buyer not found</div>;
  }
  
  return (
    <main style={{padding:20, maxWidth: '800px', margin: '0 auto'}}>
      <h1>Buyer: {buyer.fullName}</h1>
      <EditBuyerForm buyer={buyer} />
      <section style={{ marginTop: '2rem' }}>
        <h2>History (last 5 changes)</h2>
        <BuyerHistoryList buyerId={id} />
      </section>
    </main>
  );
}

// A small server component to fetch and display history
async function BuyerHistoryList({ buyerId }: { buyerId: string }) {
  const list = await prisma.buyerHistory.findMany({
    where: { buyerId },
    orderBy: { changedAt: "desc" },
    take: 5
  });

  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {list.map(l => (
        <li key={l.id} style={{ background: '#f9f9f9', padding: '10px', borderRadius: '4px', marginBottom: '8px' }}>
          <strong>{new Date(l.changedAt).toLocaleString()}</strong>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', background: '#eee', padding: '8px', marginTop: '4px' }}>
            {JSON.stringify(l.diff, null, 2)}
          </pre>
        </li>
      ))}
    </ul>
  );
}