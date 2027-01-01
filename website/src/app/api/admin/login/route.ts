import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

// Simple in-memory rate limit - in production use Redis (you already have Redis in backend/)
const attempts = new Map<string, { count:number; lockedUntil:number }>();

function isLocked(ip:string){
  const a = attempts.get(ip);
  return a && Date.now() < a.lockedUntil;
}
export async function POST(req: Request){
  const ip = req.headers.get("x-forwarded-for") || "local";
  if(isLocked(ip)) return NextResponse.json({error:"Too many attempts. Try in 15 mins."},{status:429});
  const { password } = await req.json().catch(()=>({password:""}));
  const correct = process.env.ADMIN_PASSWORD_HASH || "";
  const secret = process.env.ADMIN_SESSION_SECRET || "fallback-secret-change-me";

  // Constant-time compare - prevents timing attacks
  const ok = password.length===correct.length && crypto.timingSafeEqual(Buffer.from(password), Buffer.from(correct));
  if(!ok){
    const a = attempts.get(ip) || {count:0, lockedUntil:0};
    a.count++;
    if(a.count>=5) a.lockedUntil = Date.now()+15*60*1000;
    attempts.set(ip,a);
    return NextResponse.json({error:"Wrong password"},{status:401});
  }
  attempts.delete(ip);
  // Create signed session token - HttpOnly, cannot be read by JS / XSS
  const token = crypto.createHmac("sha256", secret).update("km-admin-"+Date.now()).digest("hex");
  const store = await cookies();
  store.set("km_admin", token, { httpOnly:true, secure: process.env.NODE_ENV==="production", sameSite:"strict", path:"/", maxAge: 60*60*4 });
  return NextResponse.json({ok:true});
}
