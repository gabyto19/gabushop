import { randomBytes } from "crypto";
import { isAdmin, unauthorized } from "@/lib/server/auth";
import { writeBytes } from "@/lib/server/storage";

const MAX_BYTES = 2 * 1024 * 1024;

/**
 * Upload one product photo. The admin UI resizes and re-encodes the picture to
 * JPEG in the browser, so the body is the raw JPEG bytes and nothing else is accepted.
 */
export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) {
    return Response.json({ error: "ფოტო ძალიან დიდია" }, { status: 413 });
  }
  const data = new Uint8Array(await request.arrayBuffer());
  if (data.length === 0 || data.length > MAX_BYTES) {
    return Response.json({ error: "ფოტო ძალიან დიდია" }, { status: 413 });
  }
  // JPEG files start with FF D8 FF.
  if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) {
    return Response.json({ error: "ფაილი არ არის ფოტო" }, { status: 400 });
  }
  const name = `${randomBytes(12).toString("hex")}.jpg`;
  await writeBytes(`images/${name}`, data, "image/jpeg");
  return Response.json({ url: `/api/images/${name}` });
}
