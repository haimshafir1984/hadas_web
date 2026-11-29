import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, isValidAdminSession } from "./admin-session";

export { ADMIN_COOKIE_NAME };

/** Single choke point for admin auth: one admin user, password from ADMIN_PASSWORD. */
export function verifyAdminCredentials(username: string, password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  return !!expected && username === "admin" && password === expected;
}

export async function checkAdminAuth(): Promise<boolean> {
  const store = await cookies();
  return isValidAdminSession(store.get(ADMIN_COOKIE_NAME)?.value);
}
