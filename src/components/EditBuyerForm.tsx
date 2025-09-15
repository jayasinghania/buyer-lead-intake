// src/components/EditBuyerForm.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import React from "react";

// The buyer prop will be passed from the server component
export default function EditBuyerForm({ buyer }: { buyer: any }) {
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    
    const fd = new FormData(e.currentTarget);
    const data: any = Object.fromEntries(fd.entries());
    
    // Format data for the API
    data.budgetMin = data.budgetMin === "" ? null : Number(data.budgetMin);
    data.budgetMax = data.budgetMax === "" ? null : Number(data.budgetMax);
    data.tags = data.tags ? String(data.tags).split(",").map((s:string)=>s.trim()).filter(Boolean) : [];
    // IMPORTANT: Pass the last known updatedAt value for the concurrency check
    data.updatedAt = buyer.updatedAt;

    try {
      const res = await fetch(`/api/buyers/${buyer.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "content-type": "application/json" }
      });

      if (res.ok) {
        alert("Update successful!");
        router.refresh(); // Reload the page to get the latest data
      } else {
        const err = await res.json();
        if (err?.error === "stale") {
          alert("Could not save. This record was changed by someone else. Please refresh the page and try again.");
        } else {
          // Provide a more detailed error from Zod if available
          const errorMessage = err.error?.fieldErrors ? JSON.stringify(err.error.fieldErrors, null, 2) : JSON.stringify(err);
          alert("Update failed: " + errorMessage);
        }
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
    <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
      <div style={formRowStyle}>
        <label style={labelStyle}>Full name</label>
        <input name="fullName" defaultValue={buyer.fullName} required style={inputStyle} />
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Email</label>
        <input name="email" type="email" defaultValue={buyer.email ?? ''} style={inputStyle} />
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Phone</label>
        <input name="phone" defaultValue={buyer.phone} required style={inputStyle} />
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>City</label>
        <select name="city" defaultValue={buyer.city} style={inputStyle}>
          <option>Chandigarh</option><option>Mohali</option><option>Zirakpur</option><option>Panchkula</option><option>Other</option>
        </select>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Property type</label>
        <select name="propertyType" defaultValue={buyer.propertyType} style={inputStyle}>
          <option>Apartment</option><option>Villa</option><option>Plot</option><option>Office</option><option>Retail</option>
        </select>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>BHK (if apt/villa)</label>
        <select name="bhk" defaultValue={buyer.bhk ?? ''} style={inputStyle}>
          <option value="">--</option>
          <option value="ONE">1</option><option value="TWO">2</option><option value="THREE">3</option><option value="FOUR">4</option><option value="STUDIO">Studio</option>
        </select>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Purpose</label>
        <select name="purpose" defaultValue={buyer.purpose} style={inputStyle}><option>Buy</option><option>Rent</option></select>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Budget min</label>
        <input name="budgetMin" type="number" defaultValue={buyer.budgetMin ?? ''} style={inputStyle} />
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Budget max</label>
        <input name="budgetMax" type="number" defaultValue={buyer.budgetMax ?? ''} style={inputStyle} />
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Timeline</label>
        <select name="timeline" defaultValue={buyer.timeline} style={inputStyle}>
          <option value="ZERO_3M">0-3m</option>
          <option value="THREE_6M">3-6m</option>
          <option value="OVER_6M">&gt;6m</option>
          <option value="Exploring">Exploring</option>
        </select>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Source</label>
        <select name="source" defaultValue={buyer.source} style={inputStyle}>
          <option>Website</option><option>Referral</option><option value="Walk_in">Walk-in</option><option>Call</option><option>Other</option>
        </select>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Notes</label>
        <textarea name="notes" defaultValue={buyer.notes ?? ''} maxLength={1000} style={inputStyle}></textarea>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Tags (comma separated)</label>
        <input name="tags" defaultValue={(buyer.tags || []).join(', ')} style={inputStyle}/>
      </div>
      <div style={formRowStyle}>
        <label style={labelStyle}>Status</label>
        <select name="status" defaultValue={buyer.status} style={inputStyle}>
            <option>New</option><option>Qualified</option><option>Contacted</option><option>Visited</option><option>Negotiation</option><option>Converted</option><option>Dropped</option>
        </select>
      </div>

      <button disabled={submitting} type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        {submitting ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}