"use client";
import { useEffect, useState } from "react";
import { fetchMe, getToken } from "@/lib/auth";
export default function AdminPage() {
  const [status, setStatus] = useState("Checking...");
  useEffect(() => {
    fetchMe().then(async (me) => {
      if (!me.roles.includes("ADMIN")) { setStatus("✕ Access denied — you are not ADMIN"); return; }
      const res = await fetch("/api/v1/admin/ping", { headers: { Authorization: `Bearer ${getToken()}` } });
      setStatus(res.ok ? "✓ Admin OK — backend /admin/ping returned 200" : `Backend said ${res.status}`);
    }).catch(() => setStatus("Please login first"));
  }, []);
  return (
    <main className="km-page"><div className="km-wrap"><div className="km-card">
      <div className="km-brand">KM Movies Zambia • Admin</div>
      <h1 className="km-title">Admin Dashboard</h1>
      <p>{status}</p>
      <a href="/me">← Back to profile</a>
    </div></div></main>
  );
}
