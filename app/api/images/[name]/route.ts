import { readBytes } from "@/lib/server/storage";

/** Serves a photo uploaded through the admin panel. Names are random and never reused, so it caches forever. */
export async function GET(_request: Request, { params }: RouteContext<"/api/images/[name]">) {
  const { name } = await params;
  if (!/^[0-9a-f]{24}\.jpg$/.test(name)) return new Response("Not found", { status: 404 });
  const data = await readBytes(`images/${name}`);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(data), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
