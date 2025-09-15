// src/components/BuyersTable.tsx
"use client";
import Link from "next/link";
import React from "react"; // Import React to use its types

// Using 'any' for now as per the prompt, but you could define a strict type
export default function BuyersTable({ items, total, page, pageSize }: any) {
  
  // Explicitly type the style objects
  const tableHeaderStyle: React.CSSProperties = { 
    padding: '10px', 
    borderBottom: '2px solid #ddd', 
    background: '#f7f7f7', 
    textAlign: 'left' 
  };
  
  const tableCellStyle: React.CSSProperties = { 
    padding: '10px', 
    borderBottom: '1px solid #eee' 
  };

  return (
    <div>
      <table style={{width:"100%", borderCollapse:"collapse", marginTop: '20px'}}>
        <thead>
          <tr>
            <th style={tableHeaderStyle}>Name</th>
            <th style={tableHeaderStyle}>Phone</th>
            <th style={tableHeaderStyle}>City</th>
            <th style={tableHeaderStyle}>Property</th>
            <th style={tableHeaderStyle}>Budget</th>
            <th style={tableHeaderStyle}>Timeline</th>
            <th style={tableHeaderStyle}>Status</th>
            <th style={tableHeaderStyle}>UpdatedAt</th>
            <th style={tableHeaderStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((b: any) => (
            <tr key={b.id}>
              <td style={tableCellStyle}>{b.fullName}</td>
              <td style={tableCellStyle}>{b.phone}</td>
              <td style={tableCellStyle}>{b.city}</td>
              <td style={tableCellStyle}>{b.propertyType}</td>
              <td style={tableCellStyle}>{b.budgetMin ?? "-"} - {b.budgetMax ?? "-"}</td>
              <td style={tableCellStyle}>{b.timeline}</td>
              <td style={tableCellStyle}>{b.status}</td>
              <td style={tableCellStyle}>{new Date(b.updatedAt).toLocaleString()}</td>
              <td style={tableCellStyle}>
                <Link href={`/buyers/${b.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>View</Link>
              </td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', padding: '20px' }}>No results</td></tr>}
        </tbody>
      </table>

      <div style={{marginTop:12, color: '#555'}}>
        Page {page} of {Math.ceil(total / pageSize)} — {total} results
      </div>
    </div>
  );
}