// Shared by the middleware (edge) and the login route (node), so it uses only Web Crypto.
// The password is never stored in the code (the repository is public): set ADMIN_PASSWORD in the environment.
export const ADMIN_COOKIE_NAME = "parpar_admin_session";

// The session cookie is an HMAC keyed by a server-only secret, so it cannot be guessed or forged.
// Changing the password or the secret signs everyone out.
export async function adminSessionToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET || process.env.DATABASE_URL;
  if (!password || !secret) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`admin-session:${password}`));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function isValidAdminSession(cookieValue: string | undefined): Promise<boolean> {
  const token = await adminSessionToken();
  return !!token && cookieValue === token;
}
