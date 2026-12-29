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
    e.preventDefault();
    setErr("");
    try {
      await login(user, pass);
      router.push("/me");
    } catch (e: any) {
      setErr(e.message);
    }
  }

  return (
    <main style={{ maxWidth: 420, margin: "60px auto", fontFamily: "sans-serif" }}>
      <h1>KM Movies Zambia — Login</h1>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input value={user} onChange={(e) => setUser(e.target.value)} placeholder="Username or email" />
        <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Password" />
        <button type="submit">Login</button>
      </form>
      {err && <p style={{ color: "red" }}>{err}</p>}
    </main>
  );
}
