import { NextRequest, NextResponse } from "next/server";
import { verifyAdminCredentials } from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME, adminSessionToken } from "@/lib/admin-session";

// Brute-force brake: after 8 failed attempts from an address, block it for 15 minutes (per server process).
const MAX_FAILS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map<string, { count: number; until: number }>();

export async function POST(req: NextRequest) {
  const token = await adminSessionToken();
  if (!token) {
    return NextResponse.json({ error: "הכניסה לניהול לא מוגדרת בשרת (חסר ADMIN_PASSWORD)" }, { status: 503 });
  }

  // the last entry is the one added by our own reverse proxy; earlier ones are client-controlled
  const ip = req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  const entry = fails.get(ip);
  if (entry && entry.until > Date.now() && entry.count >= MAX_FAILS) {
    return NextResponse.json({ error: "יותר מדי ניסיונות. נסו שוב בעוד רבע שעה" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "");
  const password = String(body?.password ?? "");

  if (!verifyAdminCredentials(username, password)) {
    const live = entry && entry.until > Date.now();
    fails.set(ip, { count: live ? entry.count + 1 : 1, until: live ? entry.until : Date.now() + WINDOW_MS });
    return NextResponse.json({ error: "שם משתמש או סיסמה שגויים" }, { status: 401 });
  }

  fails.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}
