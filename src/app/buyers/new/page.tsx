// src/app/buyers/new/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import React from "react";

export default function NewBuyerPage() {
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const data: any = Object.fromEntries(fd.entries());
    
    // Convert budgets and handle empty strings
    if (data.budgetMin === "") delete data.budgetMin; else data.budgetMin = Number(data.budgetMin);
    if (data.budgetMax === "") delete data.budgetMax; else data.budgetMax = Number(data.budgetMax);
    
    // Split tags into an array
    data.tags = data.tags ? String(data.tags).split(",").map((s:string)=>s.trim()).filter(Boolean) : [];

    try {
      const res = await fetch("/api/buyers", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "content-type": "application/json" }
      });
      if (res.ok) {
        router.push("/buyers");
        router.refresh(); // Refresh the buyers list page to show the new entry
      } else {
        const err = await res.json();
        alert("Error: " + (err?.error?.message ?? JSON.stringify(err)));
      }
    } catch (error) {
      console.error(error);
      alert("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  }

  const formRowStyle: React.CSSProperties = { marginBottom: '1rem' };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' };

  return (
    <main style={{padding:20, maxWidth: '600px', margin: '0 auto'}}>
      <h1>Create Lead</h1>
      <form onSubmit={handleSubmit}>
        <div style={formRowStyle}>
          <label style={labelStyle}>Full name</label>
          <input name="fullName" required minLength={2} style={inputStyle} />
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Email</label>
          <input name="email" type="email" style={inputStyle} />
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Phone</label>
          <input name="phone" required style={inputStyle} />
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>City</label>
          <select name="city" defaultValue="Chandigarh" style={inputStyle}>
            <option>Chandigarh</option><option>Mohali</option><option>Zirakpur</option><option>Panchkula</option><option>Other</option>
          </select>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Property type</label>
          <select name="propertyType" defaultValue="Apartment" style={inputStyle}>
            <option>Apartment</option><option>Villa</option><option>Plot</option><option>Office</option><option>Retail</option>
          </select>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>BHK (if apt/villa)</label>
          <select name="bhk" defaultValue="" style={inputStyle}>
            <option value="">--</option>
            <option value="ONE">1</option><option value="TWO">2</option><option value="THREE">3</option><option value="FOUR">4</option><option value="STUDIO">Studio</option>
          </select>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Purpose</label>
          <select name="purpose" style={inputStyle}><option>Buy</option><option>Rent</option></select>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Budget min</label>
          <input name="budgetMin" type="number" style={inputStyle} />
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Budget max</label>
          <input name="budgetMax" type="number" style={inputStyle} />
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Timeline</label>
          <select name="timeline" style={inputStyle}>
            <option value="ZERO_3M">0-3m</option>
            <option value="THREE_6M">3-6m</option>
            <option value="OVER_6M">&gt;6m</option>
            <option value="Exploring">Exploring</option>
          </select>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Source</label>
          <select name="source" style={inputStyle}>
            <option>Website</option><option>Referral</option><option value="Walk_in">Walk-in</option><option>Call</option><option>Other</option>
          </select>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Notes</label>
          <textarea name="notes" maxLength={1000} style={inputStyle}></textarea>
        </div>
        <div style={formRowStyle}>
          <label style={labelStyle}>Tags (comma separated)</label>
          <input name="tags" style={inputStyle}/>
        </div>

        <button disabled={submitting} type="submit" style={{ padding: '10px 20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {submitting ? 'Creating...' : 'Create'}
        </button>
      </form>
    </main>
  );
}