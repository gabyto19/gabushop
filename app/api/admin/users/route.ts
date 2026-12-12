import { isAdmin, unauthorized } from "@/lib/server/auth";
import { listUsers } from "@/lib/server/users";

/** Registered shoppers for the admin panel. Password hashes never leave the server. */
export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return Response.json(await listUsers());
}
