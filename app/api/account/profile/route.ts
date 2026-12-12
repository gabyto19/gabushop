import { currentUser, sanitizeProfile, saveUser } from "@/lib/server/users";

/** Saves the signed-in shopper's profile (sizes, garage, kids, pets). */
export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const profile = sanitizeProfile(await request.json().catch(() => null));
  await saveUser({ ...user, profile });
  return Response.json({ profile });
}
