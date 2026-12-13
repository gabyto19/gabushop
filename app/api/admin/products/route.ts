import { categoryById } from "@/lib/categories";
import { isAdmin, unauthorized } from "@/lib/server/auth";
import { readProducts, saveProducts } from "@/lib/server/data";
import type { Fitment, PetSize, Product, SizeType } from "@/lib/types";

const SIZE_TYPES: SizeType[] = ["shirt", "pants", "shoes", "kidShoes"];
const PET_SIZES: PetSize[] = ["S", "M", "L"];
const MAX_IMAGES = 8;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);

/** Rebuilds a product from untrusted input, keeping only known, valid fields. Returns an error string on failure. */
function parseProduct(raw: Record<string, unknown>): Omit<Product, "id"> | string {
  const slug = text(raw.slug, 80);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return "slug: მხოლოდ პატარა ლათინური ასოები, ციფრები და ტირე";
  const category = text(raw.category, 40);
  if (!categoryById[category]) return "კატეგორია არასწორია";
  const names = (raw.name ?? {}) as Record<string, unknown>;
  const ka = text(names.ka, 160);
  if (!ka) return "ქართული სახელი სავალდებულოა";
  const brand = text(raw.brand, 80);
  if (!brand) return "ბრენდი სავალდებულოა";
  const price = num(raw.price);
  const stock = num(raw.stock);
  if (!(price > 0)) return "ფასი უნდა იყოს დადებითი რიცხვი";
  if (!Number.isInteger(stock) || stock < 0) return "მარაგი უნდა იყოს მთელი რიცხვი (0 ან მეტი)";
  // Photos in gallery order; a lone `image` is accepted for older clients.
  const rawImages: unknown[] = Array.isArray(raw.images) ? raw.images : [raw.image];
  const images = [...new Set(rawImages.map((i) => text(i, 500)).filter(Boolean))];
  if (images.length > MAX_IMAGES) return `ერთ პროდუქტზე მაქსიმუმ ${MAX_IMAGES} ფოტო შეიძლება`;
  // Each one is an external https link, a photo bundled with the site, or one uploaded in the admin panel.
  if (images.some((i) => !/^(https:\/\/|\/products\/[\w.-]+$|\/api\/images\/[0-9a-f]{24}\.jpg$)/.test(i))) {
    return "ფოტოს ბმული უნდა იწყებოდეს https://-ით";
  }

  const product: Omit<Product, "id"> = {
    slug,
    category,
    brand,
    price: Math.round(price * 100) / 100,
    stock,
    rating: Math.min(5, Math.max(0, num(raw.rating) || 0)),
    reviews: Math.max(0, Math.trunc(num(raw.reviews) || 0)),
    // Missing translations fall back to the Georgian name.
    name: { ka, ru: text(names.ru, 160) || ka, en: text(names.en, 160) || ka },
  };
  if (images.length) {
    product.image = images[0];
    product.images = images;
  }

  const sizes = raw.sizes as { type?: unknown; options?: unknown } | undefined;
  if (sizes && Array.isArray(sizes.options)) {
    const options = sizes.options.map((o) => text(o, 12)).filter(Boolean).slice(0, 30);
    if (options.length) {
      if (!SIZE_TYPES.includes(sizes.type as SizeType)) return "ზომის ტიპი არასწორია";
      product.sizes = { type: sizes.type as SizeType, options: [...new Set(options)] };
    }
  }

  if (raw.universal === true) product.universal = true;
  if (Array.isArray(raw.fitment)) {
    const fitment: Fitment[] = [];
    for (const f of raw.fitment.slice(0, 200) as Record<string, unknown>[]) {
      const make = text(f?.make, 40);
      const model = text(f?.model, 40);
      const from = num(f?.from);
      const to = num(f?.to);
      if (!make || !model || !Number.isInteger(from) || !Number.isInteger(to) || from > to) {
        return "თავსებადობა: თითო ხაზზე — მარკა, მოდელი, წლიდან, წლამდე";
      }
      fitment.push({ make, model, from, to });
    }
    if (fitment.length) product.fitment = fitment;
  }

  const pet = raw.pet as { type?: unknown; sizes?: unknown } | undefined;
  if (pet && (pet.type === "dog" || pet.type === "cat")) {
    const sizes = Array.isArray(pet.sizes) ? PET_SIZES.filter((s) => (pet.sizes as unknown[]).includes(s)) : [];
    product.pet = sizes.length ? { type: pet.type, sizes } : { type: pet.type };
  }
  return product;
}

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return Response.json(await readProducts());
}

/** Create (no id) or update (with id) one product. */
export async function PUT(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object") return Response.json({ error: "invalid json" }, { status: 400 });
  const parsed = parseProduct(raw);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });

  const products = await readProducts();
  const id = typeof raw.id === "number" ? raw.id : null;
  if (products.some((p) => p.slug === parsed.slug && p.id !== id)) {
    return Response.json({ error: "ასეთი slug უკვე არსებობს" }, { status: 409 });
  }

  let saved: Product;
  if (id === null) {
    saved = { id: Math.max(0, ...products.map((p) => p.id)) + 1, ...parsed };
    products.push(saved);
  } else {
    const index = products.findIndex((p) => p.id === id);
    if (index < 0) return Response.json({ error: "not found" }, { status: 404 });
    saved = { id, ...parsed };
    products[index] = saved;
  }
  await saveProducts(products);
  return Response.json(saved);
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const id = Number(new URL(request.url).searchParams.get("id"));
  const products = await readProducts();
  const next = products.filter((p) => p.id !== id);
  if (next.length === products.length) return Response.json({ error: "not found" }, { status: 404 });
  await saveProducts(next);
  return Response.json({ ok: true });
}
