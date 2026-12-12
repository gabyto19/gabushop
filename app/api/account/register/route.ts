import { accountsEnabled, createUser, startSession, toAccount } from "@/lib/server/users";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!accountsEnabled()) return Response.json({ error: "disabled" }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!name || !EMAIL.test(email) || password.length < 8 || password.length > 200) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const user = await createUser(email, name, password);
  if (!user) return Response.json({ error: "taken" }, { status: 409 });
  await startSession(user);
  return Response.json({ user: toAccount(user), profile: user.profile }, { status: 201 });
}
