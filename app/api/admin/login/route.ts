import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminConfigured, isAdmin, login } from "@/lib/server/auth";

/** Session check for the admin UI. */
export async function GET() {
  return Response.json({ admin: await isAdmin(), configured: adminConfigured() });
}

export async function POST(request: Request) {
  const { password } = await request.json().catch(() => ({}));
  const token = typeof password === "string" ? login(password) : null;
  if (!token) {
    // Slow down password guessing.
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "wrong password" }, { status: 401 });
  }
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return Response.json({ admin: true });
}

export async function DELETE() {
  (await cookies()).delete(ADMIN_COOKIE);
  return Response.json({ admin: false });
}
