// src/components/EditBuyerForm.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import React from "react";

export default function EditBuyerForm({ buyer }: { buyer: any }) {
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    
    const fd = new FormData(e.currentTarget);
    const data: any = Object.fromEntries(fd.entries());
    
    data.budgetMin = data.budgetMin === "" ? null : Number(data.budgetMin);
    data.budgetMax = data.budgetMax === "" ? null : Number(data.budgetMax);
    data.tags = data.tags ? String(data.tags).split(",").map((s:string)=>s.trim()).filter(Boolean) : [];
    data.updatedAt = buyer.updatedAt;

    try {
      const res = await fetch(`/api/buyers/${buyer.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "content-type": "application/json" }
      });

      if (res.ok) {
        alert("Update successful!");
        router.refresh();
      } else {
        const err = await res.json();
        if (err?.error === "stale") {
          alert("Could not save. This record was changed by someone else. Please refresh and try again.");
        } else {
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

  // --- NEW DELETE FUNCTION ---
  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this lead? This action cannot be undone.")) {
      return;
    }
    
    try {
      const res = await fetch(`/api/buyers/${buyer.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to delete');
      }
      alert('Lead deleted successfully.');
      router.push('/buyers'); // Redirect to the buyers list
      router.refresh();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  }

  const formRowStyle: React.CSSProperties = { marginBottom: '1rem' };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
      {/* All the form fields go here... */}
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
      {/* ... Add the rest of the fields like in the previous step ... */}
      <div style={formRowStyle}>
        <label style={labelStyle}>Status</label>
        <select name="status" defaultValue={buyer.status} style={inputStyle}>
            <option>New</option><option>Qualified</option><option>Contacted</option><option>Visited</option><option>Negotiation</option><option>Converted</option><option>Dropped</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button disabled={submitting} type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
        {/* --- NEW DELETE BUTTON --- */}
        <button type="button" onClick={handleDelete} style={{ padding: '10px 20px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Delete Lead
        </button>
      </div>
    </form>
  );
}