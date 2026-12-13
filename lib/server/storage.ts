import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { del, get, list, put } from "@vercel/blob";

// JSON document storage. On Vercel it uses a private Blob store; without a
// Blob token (local development) it uses files under .data/.

const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const LOCAL_DIR = path.join(process.cwd(), ".data");

export async function readJson<T>(key: string): Promise<T | null> {
  if (useBlob) {
    const res = await get(key, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return null;
    return (await new Response(res.stream).json()) as T;
  }
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, key), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  const body = JSON.stringify(value);
  if (useBlob) {
    await put(key, body, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return;
  }
  const file = path.join(LOCAL_DIR, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, body);
}

export async function listKeys(prefix: string): Promise<string[]> {
  if (useBlob) {
    const keys: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, cursor });
      keys.push(...page.blobs.map((b) => b.pathname));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return keys;
  }
  try {
    const names = await fs.readdir(path.join(LOCAL_DIR, prefix));
    return names.map((n) => prefix + n);
  } catch {
    return [];
  }
}

export async function removeKey(key: string): Promise<void> {
  if (useBlob) await del(key);
  else await fs.rm(path.join(LOCAL_DIR, key), { force: true });
}

// Binary files (uploaded product photos) live in the same store as the JSON documents.

export async function readBytes(key: string): Promise<Uint8Array | null> {
  if (useBlob) {
    const res = await get(key, { access: "private" });
    if (!res || res.statusCode !== 200) return null;
    return new Uint8Array(await new Response(res.stream).arrayBuffer());
  }
  try {
    return await fs.readFile(path.join(LOCAL_DIR, key));
  } catch {
    return null;
  }
}

export async function writeBytes(key: string, data: Uint8Array, contentType: string): Promise<void> {
  if (useBlob) {
    await put(key, Buffer.from(data), { access: "private", addRandomSuffix: false, contentType });
    return;
  }
  const file = path.join(LOCAL_DIR, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
}
