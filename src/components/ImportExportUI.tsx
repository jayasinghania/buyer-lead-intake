// src/components/ImportExportUI.tsx
"use client";
import { useSearchParams } from 'next/navigation';
import React, { useRef, useState } from 'react';

export default function ImportExportUI() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const searchParams = useSearchParams();

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(JSON.stringify(result.errors || result, null, 2));
      }
      alert(`Successfully imported ${result.inserted} leads!`);
      window.location.reload(); // Reload to see the new data
    } catch (error: any) {
      alert('Import failed:\n' + error.message);
    } finally {
      setUploading(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExport = () => {
    // This will create a URL like /api/buyers/export?city=Chandigarh&q=...
    const exportUrl = `/api/buyers/export?${searchParams.toString()}`;
    window.open(exportUrl, '_blank');
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImport}
        style={{ display: 'none' }}
        accept=".csv"
      />
      <button onClick={() => fileInputRef.current?.click()} disabled={uploading} style={{ padding: '8px 12px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        {uploading ? 'Importing...' : 'Import CSV'}
      </button>
      <button onClick={handleExport} style={{ padding: '8px 12px', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        Export CSV
      </button>
    </>
  );
}