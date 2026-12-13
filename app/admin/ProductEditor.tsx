"use client";

import { useState } from "react";
import { categories } from "@/lib/categories";
import type { PetSize, Product, SizeType } from "@/lib/types";

// Form state: everything as strings so inputs stay controlled.
interface Draft {
  slug: string;
  ka: string;
  ru: string;
  en: string;
  brand: string;
  category: string;
  price: string;
  stock: string;
  image: string;
  sizeType: SizeType;
  sizeOptions: string;
  universal: boolean;
  fitment: string;
  petType: "" | "dog" | "cat";
  petSizes: PetSize[];
}

const sizeTypeLabels: Record<SizeType, string> = {
  shirt: "ზედა (მაისური, პერანგი)",
  pants: "შარვალი",
  shoes: "ფეხსაცმელი",
  kidShoes: "ბავშვის ფეხსაცმელი",
};

function toDraft(p?: Product): Draft {
  return {
    slug: p?.slug ?? "",
    ka: p?.name.ka ?? "",
    ru: p?.name.ru ?? "",
    en: p?.name.en ?? "",
    brand: p?.brand ?? "",
    category: p?.category ?? categories[0].id,
    price: p ? String(p.price) : "",
    stock: p ? String(p.stock) : "0",
    image: p?.image ?? "",
    sizeType: p?.sizes?.type ?? "shirt",
    sizeOptions: p?.sizes?.options.join(", ") ?? "",
    universal: Boolean(p?.universal),
    fitment: (p?.fitment ?? []).map((f) => `${f.make}, ${f.model}, ${f.from}, ${f.to}`).join("\n"),
    petType: p?.pet?.type ?? "",
    petSizes: p?.pet?.sizes ?? [],
  };
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function toPayload(d: Draft, original?: Product) {
  const isVehicle = d.category === "car-parts" || d.category === "moto";
  return {
    id: original?.id,
    rating: original?.rating ?? 0,
    reviews: original?.reviews ?? 0,
    slug: d.slug || slugify(d.en),
    name: { ka: d.ka, ru: d.ru, en: d.en },
    brand: d.brand,
    category: d.category,
    price: Number(d.price),
    stock: Number(d.stock),
    image: d.image,
    sizes: !isVehicle && d.category !== "pets"
      ? { type: d.sizeType, options: d.sizeOptions.split(",").map((s) => s.trim()).filter(Boolean) }
      : undefined,
    universal: isVehicle && d.universal,
    fitment: isVehicle && !d.universal
      ? d.fitment.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
          const [make, model, from, to] = line.split(",").map((s) => s.trim());
          return { make, model, from: Number(from), to: Number(to) };
        })
      : undefined,
    pet: d.category === "pets" && d.petType ? { type: d.petType, sizes: d.petSizes } : undefined,
  };
}

const PHOTO_MAX_SIDE = 1200;

/** Shrinks any picture the browser can open to a JPEG of at most 1200px, so uploads stay small. */
async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff"; // transparent PNG areas become white, not black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error())), "image/jpeg", 0.85),
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function ProductEditor({
  product,
  onSaved,
  onCancel,
}: {
  product?: Product; // undefined = new product
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [d, setD] = useState(() => toDraft(product));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((prev) => ({ ...prev, [key]: value }));
  const isVehicle = d.category === "car-parts" || d.category === "moto";
  const isPet = d.category === "pets";

  async function upload(file: File) {
    setUploading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/images", {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: await toJpeg(file),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.url) throw new Error(body?.error);
      set("image", body.url);
    } catch (err) {
      setError((err instanceof Error && err.message) || "ფოტოს ატვირთვა ვერ მოხერხდა. სცადეთ სხვა ფაილი.");
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toPayload(d, product)),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) return onSaved();
    const body = await res?.json().catch(() => null);
    setError(body?.error ?? "შენახვა ვერ მოხერხდა. სცადეთ თავიდან.");
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 md:p-6">
      <h2 className="text-lg font-semibold">{product ? `რედაქტირება: ${product.name.ka}` : "ახალი პროდუქტი"}</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="სახელი (ქართული) *">
          <input className="field" required value={d.ka} onChange={(e) => set("ka", e.target.value)} />
        </Field>
        <Field label="სახელი (რუსული)" hint="ცარიელი = ქართული სახელი">
          <input className="field" value={d.ru} onChange={(e) => set("ru", e.target.value)} />
        </Field>
        <Field label="სახელი (ინგლისური)" hint="ცარიელი = ქართული სახელი">
          <input className="field" value={d.en} onChange={(e) => set("en", e.target.value)} />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Field label="ბრენდი *">
          <input className="field" required value={d.brand} onChange={(e) => set("brand", e.target.value)} />
        </Field>
        <Field label="კატეგორია *">
          <select className="field" value={d.category} onChange={(e) => set("category", e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name.ka}</option>
            ))}
          </select>
        </Field>
        <Field label="ფასი (₾) *">
          <input className="field" required type="number" min="0.01" step="0.01" value={d.price} onChange={(e) => set("price", e.target.value)} />
        </Field>
        <Field label="მარაგი (ც.) *">
          <input className="field" required type="number" min="0" step="1" value={d.stock} onChange={(e) => set("stock", e.target.value)} />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="ბმულის სახელი (slug)" hint="მაგ. led-desk-lamp. ცარიელი = ინგლისური სახელიდან">
          <input className="field font-mono" value={d.slug} placeholder={slugify(d.en)} onChange={(e) => set("slug", e.target.value)} />
        </Field>
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <span className="font-semibold">ფოტო</span>
        <div className="flex flex-wrap items-center gap-4">
          {d.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.image} alt="" className="h-28 w-28 rounded-card bg-surface-low object-cover" />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-card bg-surface-low text-xs text-muted">ფოტო არ არის</div>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <label className={`btn btn-ghost cursor-pointer ${uploading ? "pointer-events-none opacity-40" : ""}`}>
                {uploading ? "იტვირთება…" : d.image ? "ფოტოს შეცვლა" : "ფოტოს ატვირთვა"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = ""; // allow picking the same file again
                    if (file) upload(file);
                  }}
                />
              </label>
              {d.image && (
                <button type="button" className="btn btn-ghost" onClick={() => set("image", "")}>ფოტოს მოხსნა</button>
              )}
            </div>
            <input
              className="field"
              aria-label="ფოტოს ბმული"
              placeholder="ან ჩასვი ფოტოს ბმული: https://..."
              value={d.image}
              onChange={(e) => set("image", e.target.value)}
            />
            <span className="text-xs text-muted">აირჩიე ფოტო კომპიუტერიდან ან ტელეფონიდან. ფოტო შეინახება, როცა პროდუქტს შეინახავ.</span>
          </div>
        </div>
      </div>

      {!isVehicle && !isPet && (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ზომები" hint="მძიმით გამოყოფილი, მაგ. S, M, L. ცარიელი = ზომის გარეშე">
            <input className="field" value={d.sizeOptions} onChange={(e) => set("sizeOptions", e.target.value)} />
          </Field>
          <Field label="ზომის ტიპი" hint="რომელ პროფილის ზომას შეედაროს">
            <select className="field" value={d.sizeType} onChange={(e) => set("sizeType", e.target.value as SizeType)}>
              {Object.entries(sizeTypeLabels).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </Field>
        </div>
      )}

      {isVehicle && (
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={d.universal} onChange={(e) => set("universal", e.target.checked)} />
            უნივერსალური (ერგება ყველა მოდელს)
          </label>
          {!d.universal && (
            <Field label="თავსებადობა" hint="თითო ხაზზე: მარკა, მოდელი, წლიდან, წლამდე. მაგ. Toyota, Corolla, 2014, 2019">
              <textarea className="field font-mono" rows={4} value={d.fitment} onChange={(e) => set("fitment", e.target.value)} />
            </Field>
          )}
        </div>
      )}

      {isPet && (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ვისთვის">
            <select className="field" value={d.petType} onChange={(e) => set("petType", e.target.value as Draft["petType"])}>
              <option value="">ყველასთვის</option>
              <option value="dog">ძაღლი</option>
              <option value="cat">კატა</option>
            </select>
          </Field>
          {d.petType && (
            <fieldset className="text-sm">
              <legend className="mb-1 font-semibold">ცხოველის ზომა (არცერთი = ყველა ზომა)</legend>
              <div className="flex gap-4 pt-2">
                {(["S", "M", "L"] as PetSize[]).map((s) => (
                  <label key={s} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-primary"
                      checked={d.petSizes.includes(s)}
                      onChange={(e) => set("petSizes", e.target.checked ? [...d.petSizes, s] : d.petSizes.filter((x) => x !== s))}
                    />
                    {s}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>
      )}

      {error && <p role="alert" className="rounded-lg bg-error-soft p-3 text-sm text-on-error-soft">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn" disabled={busy || uploading}>შენახვა</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>გაუქმება</button>
      </div>
    </form>
  );
}
