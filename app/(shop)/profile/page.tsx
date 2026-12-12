"use client";

import Link from "next/link";
import { useState } from "react";
import { Baby, Bike, Car, Cat, Dog, Ruler, ShieldCheck, Trash2 } from "lucide-react";
import { emptyVehicle, isComplete, VehiclePicker } from "@/components/VehiclePicker";
import { signOut, useAccount } from "@/lib/account";
import { useT } from "@/lib/i18n";
import { setProfile, uid, useStore } from "@/lib/store";
import type { PetSize, PetType } from "@/lib/types";

const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => String(from + i * step));

const sizeOptions = {
  shirt: ["XS", "S", "M", "L", "XL", "XXL"],
  pants: range(28, 40, 2),
  shoes: range(36, 46),
};
const kidShoeOptions = range(20, 35);

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 md:p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="btn btn-ghost border-transparent p-2 text-error">
      <Trash2 size={16} />
    </button>
  );
}

export default function ProfilePage() {
  const { t } = useT();
  const { profile } = useStore();
  const { ready, user } = useAccount();
  const [vehicle, setVehicle] = useState(emptyVehicle);
  const [kid, setKid] = useState({ name: "", shoeSize: "" });
  const [pet, setPet] = useState<{ name: string; type: PetType; size: PetSize }>({ name: "", type: "dog", size: "M" });

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{t("profile")}</h1>
        <p className="mt-2 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          {user ? t("accountSynced") : t("profileHint")}
        </p>
      </div>

      {ready && (
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface-low p-4 text-sm">
          {user ? (
            <>
              <p className="min-w-0 flex-1">
                {t("signedInAs")} <span className="font-semibold">{user.name}</span>{" "}
                <span className="break-all text-muted">({user.email})</span>
              </p>
              <button type="button" className="btn btn-ghost" onClick={() => signOut()}>{t("signOut")}</button>
            </>
          ) : (
            <>
              <p className="min-w-0 flex-1">{t("accountGuest")}</p>
              <Link href="/account" className="btn">{t("signIn")} / {t("signUp")}</Link>
            </>
          )}
        </div>
      )}

      <Section icon={<Ruler size={20} />} title={t("mySizes")}>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["shirt", "pants", "shoes"] as const).map((key) => (
            <label key={key} className="text-sm">
              {t(`${key === "shoes" ? "shoe" : key}Size`)}
              <select
                className="field mt-1"
                value={profile.sizes[key]}
                onChange={(e) => setProfile((p) => ({ ...p, sizes: { ...p.sizes, [key]: e.target.value } }))}
              >
                <option value="">{t("notSet")}</option>
                {sizeOptions[key].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </Section>

      <Section icon={<Car size={20} />} title={t("garage")}>
        {profile.vehicles.length === 0 ? (
          <p className="text-sm text-muted">{t("garageEmpty")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {profile.vehicles.map((v) => (
              <li key={v.id} className="flex items-center gap-3 rounded-lg bg-surface-low px-3 py-2">
                {v.type === "car" ? <Car size={18} aria-hidden="true" /> : <Bike size={18} aria-hidden="true" />}
                <span className="font-semibold">
                  {v.make} {v.model}
                </span>
                <span className="font-mono text-sm text-muted">{v.year}</span>
                <Link href={`/parts?v=${v.id}`} className="ml-auto text-sm font-semibold text-primary hover:underline">
                  {t("compatibleParts")}
                </Link>
                <RemoveButton
                  label={t("remove")}
                  onClick={() => setProfile((p) => ({ ...p, vehicles: p.vehicles.filter((x) => x.id !== v.id) }))}
                />
              </li>
            ))}
          </ul>
        )}
        <VehiclePicker value={vehicle} onChange={setVehicle} />
        <button
          type="button"
          className="btn self-start"
          disabled={!isComplete(vehicle)}
          onClick={() => {
            setProfile((p) => ({
              ...p,
              vehicles: [...p.vehicles, { id: uid(), type: vehicle.type, make: vehicle.make, model: vehicle.model, year: Number(vehicle.year) }],
            }));
            setVehicle(emptyVehicle);
          }}
        >
          {t("add")}
        </button>
      </Section>

      <Section icon={<Baby size={20} />} title={t("kids")}>
        {profile.kids.length > 0 && (
          <ul className="flex flex-col gap-2">
            {profile.kids.map((k) => (
              <li key={k.id} className="flex items-center gap-3 rounded-lg bg-surface-low px-3 py-2">
                <span className="font-semibold">{k.name}</span>
                <span className="text-sm text-muted">
                  {t("kidShoe")}: {k.shoeSize}
                </span>
                <span className="ml-auto">
                  <RemoveButton label={t("remove")} onClick={() => setProfile((p) => ({ ...p, kids: p.kids.filter((x) => x.id !== k.id) }))} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-2 gap-3 md:max-w-md">
          <label className="text-sm">
            {t("kidName")}
            <input className="field mt-1" value={kid.name} onChange={(e) => setKid({ ...kid, name: e.target.value })} />
          </label>
          <label className="text-sm">
            {t("kidShoe")}
            <select className="field mt-1" value={kid.shoeSize} onChange={(e) => setKid({ ...kid, shoeSize: e.target.value })}>
              <option value="">—</option>
              {kidShoeOptions.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          className="btn self-start"
          disabled={!kid.name.trim() || !kid.shoeSize}
          onClick={() => {
            setProfile((p) => ({ ...p, kids: [...p.kids, { id: uid(), name: kid.name.trim(), shoeSize: kid.shoeSize }] }));
            setKid({ name: "", shoeSize: "" });
          }}
        >
          {t("add")}
        </button>
      </Section>

      <Section icon={<Dog size={20} />} title={t("pets")}>
        {profile.pets.length > 0 && (
          <ul className="flex flex-col gap-2">
            {profile.pets.map((x) => (
              <li key={x.id} className="flex items-center gap-3 rounded-lg bg-surface-low px-3 py-2">
                {x.type === "dog" ? <Dog size={18} aria-hidden="true" /> : <Cat size={18} aria-hidden="true" />}
                <span className="font-semibold">{x.name}</span>
                <span className="text-sm text-muted">
                  {t(x.type)} · {x.size}
                </span>
                <span className="ml-auto">
                  <RemoveButton label={t("remove")} onClick={() => setProfile((p) => ({ ...p, pets: p.pets.filter((y) => y.id !== x.id) }))} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-3 gap-3 md:max-w-xl">
          <label className="text-sm">
            {t("kidName")}
            <input className="field mt-1" value={pet.name} onChange={(e) => setPet({ ...pet, name: e.target.value })} />
          </label>
          <label className="text-sm">
            {t("dog")} / {t("cat")}
            <select className="field mt-1" value={pet.type} onChange={(e) => setPet({ ...pet, type: e.target.value as PetType })}>
              <option value="dog">{t("dog")}</option>
              <option value="cat">{t("cat")}</option>
            </select>
          </label>
          <label className="text-sm">
            {t("petSize")}
            <select className="field mt-1" value={pet.size} onChange={(e) => setPet({ ...pet, size: e.target.value as PetSize })}>
              <option>S</option>
              <option>M</option>
              <option>L</option>
            </select>
          </label>
        </div>
        <button
          type="button"
          className="btn self-start"
          disabled={!pet.name.trim()}
          onClick={() => {
            setProfile((p) => ({ ...p, pets: [...p.pets, { id: uid(), ...pet, name: pet.name.trim() }] }));
            setPet({ name: "", type: "dog", size: "M" });
          }}
        >
          {t("add")}
        </button>
      </Section>

      <Link href="/orders" className="self-start font-semibold text-primary hover:underline">
        {t("myOrders")} →
      </Link>
    </>
  );
}
