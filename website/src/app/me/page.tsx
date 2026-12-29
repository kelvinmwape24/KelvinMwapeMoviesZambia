"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe, clearToken, type UserResponse } from "@/lib/auth";

export default function MePage() {
  const router = useRouter();
  const [me, setMe] = useState<UserResponse | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetchMe().then(setMe).catch((e: any) => setErr(e.message));
  }, []);

  if (err) return <main style={{ padding: 40, fontFamily: "sans-serif" }}><p>{err}</p><a href="/login">Go to login</a></main>;
  if (!me) return <main style={{ padding: 40 }}>Loading profile...</main>;

  return (
    <main style={{ maxWidth: 520, margin: "60px auto", fontFamily: "sans-serif" }}>
      <h1>Welcome, {me.displayName}</h1>
      <p><b>Username:</b> {me.username}</p>
      <p><b>Email:</b> {me.email} {me.emailVerified ? "✅ verified" : "— not verified"}</p>
      <p><b>Roles:</b> {me.roles.join(", ")}</p>
      <p><b>Joined:</b> {new Date(me.createdAt).toLocaleDateString()}</p>
      {me.roles.includes("ADMIN") && <p><a href="/admin">→ Go to Admin Dashboard</a></p>}
      <button onClick={() => { clearToken(); router.push("/login"); }}>Logout</button>
    </main>
  );
}
