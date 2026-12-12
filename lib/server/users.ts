import "server-only";
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { promisify } from "util";
import type { Account, Customer, PetSize, Profile } from "../types";
import { listKeys, readJson, writeJson } from "./storage";

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

// Shopper accounts. One JSON file per user, keyed by a hash of the email, so
// the email never appears in a storage path and lookups need no index.

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string; // "salt:hash", both hex (scrypt)
  createdAt: string;
  profile: Profile;
  orderIds: string[];
}

export const emptyProfile: Profile = { sizes: { shirt: "", pants: "", shoes: "" }, vehicles: [], kids: [], pets: [] };

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
const userId = (email: string) => createHash("sha256").update(normalizeEmail(email)).digest("hex").slice(0, 32);
const userKey = (id: string) => `users/${id}.json`;

export const toAccount = (u: UserRecord): Account => ({ id: u.id, email: u.email, name: u.name });

async function hashPassword(password: string, salt = randomBytes(16)): Promise<string> {
  const hash = await scryptAsync(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  const expected = Buffer.from(hashHex ?? "", "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex ?? "", "hex"), 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export const getUser = (id: string) => (/^[a-f0-9]{32}$/.test(id) ? readJson<UserRecord>(userKey(id)) : null);
export const saveUser = (user: UserRecord) => writeJson(userKey(user.id), user);

/** All registered shoppers, newest first, without credentials. */
export async function listUsers(): Promise<Customer[]> {
  const keys = await listKeys("users/");
  const users = await Promise.all(keys.map((k) => readJson<UserRecord>(k)));
  return users
    .filter((u): u is UserRecord => u !== null)
    .map((u) => ({ ...toAccount(u), createdAt: u.createdAt, profile: { ...emptyProfile, ...u.profile } }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Returns null when the email is already registered. */
export async function createUser(email: string, name: string, password: string): Promise<UserRecord | null> {
  const id = userId(email);
  if (await getUser(id)) return null;
  const user: UserRecord = {
    id,
    email: normalizeEmail(email),
    name,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
    profile: emptyProfile,
    orderIds: [],
  };
  await saveUser(user);
  return user;
}

export async function checkCredentials(email: string, password: string): Promise<UserRecord | null> {
  const user = await getUser(userId(email));
  // Hash even when the user is unknown so both cases take similar time.
  const ok = await passwordMatches(password, user?.passwordHash ?? "00:00");
  return user && ok ? user : null;
}

// --- Sessions: a signed cookie "<userId>.<expiry>.<signature>", no server-side state ---

const SESSION_COOKIE = "gs_session";
const SESSION_DAYS = 30;

function sessionSecret(): string | null {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  // Without a dedicated secret, derive one from the storage token (a server-only secret).
  const blob = process.env.BLOB_READ_WRITE_TOKEN;
  if (blob) return createHmac("sha256", blob).update("gabushop-session-secret").digest("hex");
  return process.env.NODE_ENV === "production" ? null : "local-development-only";
}

export const accountsEnabled = () => sessionSecret() !== null;

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("hex");

export async function startSession(user: UserRecord): Promise<void> {
  const secret = sessionSecret();
  if (!secret) throw new Error("accounts are not configured");
  const payload = `${user.id}.${Date.now() + SESSION_DAYS * 86_400_000}`;
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<UserRecord | null> {
  const secret = sessionSecret();
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!secret || !cookie) return null;
  const [id, expiry, signature] = cookie.split(".");
  if (!id || !expiry || !signature) return null;
  const expected = Buffer.from(sign(`${id}.${expiry}`, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (Number(expiry) < Date.now()) return null;
  return getUser(id);
}

// --- Profile coming from the browser is untrusted: rebuild it field by field ---

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max) : []) as Record<string, unknown>[];

export function sanitizeProfile(raw: unknown): Profile {
  const p = (raw ?? {}) as Record<string, unknown>;
  const sizes = (p.sizes ?? {}) as Record<string, unknown>;
  return {
    sizes: { shirt: str(sizes.shirt, 6), pants: str(sizes.pants, 6), shoes: str(sizes.shoes, 6) },
    vehicles: list(p.vehicles, 20)
      .map((v) => ({
        id: str(v.id, 16),
        type: v.type === "moto" ? ("moto" as const) : ("car" as const),
        make: str(v.make, 40),
        model: str(v.model, 40),
        year: Math.trunc(Number(v.year)),
      }))
      .filter((v) => v.id && v.make && v.model && v.year >= 1950 && v.year <= 2100),
    kids: list(p.kids, 20)
      .map((k) => ({ id: str(k.id, 16), name: str(k.name, 40), shoeSize: str(k.shoeSize, 6) }))
      .filter((k) => k.id && k.name),
    pets: list(p.pets, 20)
      .map((x) => ({
        id: str(x.id, 16),
        name: str(x.name, 40),
        type: x.type === "cat" ? ("cat" as const) : ("dog" as const),
        size: (["S", "M", "L"].includes(x.size as string) ? x.size : "M") as PetSize,
      }))
      .filter((x) => x.id && x.name),
  };
}
