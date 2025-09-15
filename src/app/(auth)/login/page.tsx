// src/app/(auth)/login/page.tsx
"use client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  async function demoLogin(name: string, email?: string) {
    const res = await fetch("/api/auth/demo", {
      method: "POST",
      body: JSON.stringify({ name, email }),
      headers: { "content-type": "application/json" },
    });
    if (res.ok) {
      router.push("/buyers"); // This page doesn't exist yet, so a 404 is normal
    } else {
      alert("login failed");
    }
  }

  return (
    <main style={{ padding: 20, fontFamily: 'sans-serif', textAlign: 'center' }}>
      <h1>Demo Login</h1>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
        <button onClick={() => demoLogin("Alice", "alice@example.com")} style={{ padding: '10px 20px' }}>Login as Alice</button>
        <button onClick={() => demoLogin("Bob", "bob@example.com")} style={{ padding: '10px 20px' }}>Login as Bob</button>
      </div>
      <p>Or create a quick random demo user:</p>
      <button onClick={() => demoLogin("Demo")} style={{ padding: '10px 20px' }}>Random demo</button>
    </main>
  );
}