import { accountsEnabled, checkCredentials, startSession, toAccount } from "@/lib/server/users";

export async function POST(request: Request) {
  if (!accountsEnabled()) return Response.json({ error: "disabled" }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.slice(0, 200) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  const user = email && password ? await checkCredentials(email, password) : null;
  if (!user) {
    // Slow down password guessing; the same answer for unknown email and wrong password.
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "wrong" }, { status: 401 });
  }
  await startSession(user);
  return Response.json({ user: toAccount(user), profile: user.profile });
}
