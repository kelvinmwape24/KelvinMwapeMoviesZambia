"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";
export default function LoginPage() {
  const router = useRouter();
  const [user, setUser] = useState("testuser1");
  const [pass, setPass] = useState("Str0ngPass1");
  const [err, setErr] = useState("");
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { await login(user, pass); router.push("/me"); }
    catch (e: any) { setErr("⚠ " + e.message); }
  }
  return (
    <main className="km-page"><div className="km-wrap"><div className="km-card">
      <div className="km-brand">KM Movies Zambia</div>
      <h1 className="km-title">Entertainment Without Boundaries.</h1>
      <p className="km-sub">Login to watch, save and continue.</p>
      <form onSubmit={onSubmit}>
        <input className="km-input" value={user} onChange={(e) => setUser(e.target.value)} placeholder="Username or email" />
        <input className="km-input" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Password" />
        <button className="km-btn" type="submit">Login →</button>
      </form>
      {err && <p className="km-err">{err}</p>}
    </div></div></main>
  );
}
