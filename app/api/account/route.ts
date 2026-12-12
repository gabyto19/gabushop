import { accountsEnabled, currentUser, toAccount } from "@/lib/server/users";

/** Who is signed in (if anyone), with their saved profile. */
export async function GET() {
  const user = await currentUser();
  return Response.json({
    enabled: accountsEnabled(),
    user: user ? toAccount(user) : null,
    profile: user?.profile ?? null,
  });
}
