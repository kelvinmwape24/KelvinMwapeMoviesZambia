"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe, clearToken, type UserResponse } from "@/lib/auth";
export default function MePage() {
  const router = useRouter();
  const [me, setMe] = useState<UserResponse | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { fetchMe().then(setMe).catch((e: any) => setErr(e.message)); }, []);
  if (err) return <main className="km-page"><div className="km-wrap"><div className="km-card"><p>{err}</p><a href="/login">Go to login</a></div></div></main>;
  if (!me) return <main className="km-page"><div className="km-wrap"><div className="km-card">Loading profile...</div></div></main>;
  return (
    <main className="km-page"><div className="km-wrap"><div className="km-card">
      <div className="km-brand">KM Movies Zambia</div>
      <h1 className="km-title">Welcome, {me.displayName}</h1>
      <div className="km-row"><span className="km-label">Username</span><span>{me.username}</span></div>
      <div className="km-row"><span className="km-label">Email</span><span>{me.email}</span></div>
      <div className="km-row"><span className="km-label">Verified</span><span>{me.emailVerified ? "✓ Yes — Verified" : "✕ No — Not verified"}</span></div>
      <div className="km-row"><span className="km-label">Roles</span><span>{me.roles.map((r) => <span key={r} className="km-badge" style={{ marginLeft: 6 }}>{r}</span>)}</span></div>
      <div className="km-row"><span className="km-label">Joined</span><span>{new Date(me.createdAt).toLocaleDateString()}</span></div>
      {me.roles.includes("ADMIN") && <p style={{ marginTop: 18 }}><a href="/admin">→ Go to Admin Dashboard</a></p>}
      <button className="km-btn-ghost" onClick={() => { clearToken(); router.push("/login"); }}>Logout</button>
    </div></div></main>
  );
}
