import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

// Single-admin auth: the password lives in the ADMIN_PASSWORD env var and the
// session cookie holds an HMAC derived from it (never the password itself).
// Changing the password signs everyone out.

export const ADMIN_COOKIE = "gs_admin";

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

function sessionToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", password).update("gabushop-admin-session").digest("hex");
}

export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

/** Returns the session token when the password is right, otherwise null. */
export function login(password: string): string | null {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !safeEqual(password, expected)) return null;
  return sessionToken();
}

export async function isAdmin(): Promise<boolean> {
  const token = sessionToken();
  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(token && cookie && safeEqual(cookie, token));
}

export const unauthorized = () => Response.json({ error: "unauthorized" }, { status: 401 });
