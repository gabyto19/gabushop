"use client";

import { useSyncExternalStore } from "react";
import type { CartItem, Currency, Locale, Order, Profile } from "./types";

// Browser-side state. For signed-in shoppers lib/account.ts mirrors the profile to the server.
export interface State {
  locale: Locale;
  currency: Currency;
  cart: CartItem[];
  profile: Profile;
  orders: Order[];
}

const KEY = "gabushop-v1";

export const emptyProfile: Profile = {
  sizes: { shirt: "", pants: "", shoes: "" },
  vehicles: [],
  kids: [],
  pets: [],
};

const initial: State = { locale: "ka", currency: "GEL", cart: [], profile: emptyProfile, orders: [] };

let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    state = { ...initial, ...saved, profile: { ...emptyProfile, ...saved.profile } };
  } catch {
    // Storage unavailable or corrupted: start from defaults.
  }
}

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getSnapshot() {
  load();
  return state;
}

export function update(fn: (s: State) => Partial<State>) {
  load();
  state = { ...state, ...fn(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Keep working in memory if storage is unavailable.
  }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, getSnapshot, () => initial);
}

/** True once the browser state (not the server default) is being rendered. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function addToCart(slug: string, size?: string) {
  update((s) => {
    const found = s.cart.find((i) => i.slug === slug && i.size === size);
    return {
      cart: found
        ? s.cart.map((i) => (i === found ? { ...i, qty: i.qty + 1 } : i))
        : [...s.cart, { slug, size, qty: 1 }],
    };
  });
}

export function setQty(slug: string, size: string | undefined, qty: number) {
  update((s) => ({
    cart: s.cart
      .map((i) => (i.slug === slug && i.size === size ? { ...i, qty } : i))
      .filter((i) => i.qty > 0),
  }));
}

/** Keeps a copy of a placed order for the shopper's history and empties the cart. */
export function recordOrder(order: Order) {
  update((s) => ({ orders: [order, ...s.orders], cart: [] }));
}

export function setProfile(fn: (p: Profile) => Profile) {
  update((s) => ({ profile: fn(s.profile) }));
}

// --- USD exchange rate (GEL per 1 USD), fetched once from our API route ---
const FALLBACK_RATE = 2.7;
let rate = FALLBACK_RATE;
let rateRequested = false;
const rateListeners = new Set<() => void>();

function subscribeRate(cb: () => void) {
  rateListeners.add(cb);
  if (!rateRequested) {
    rateRequested = true;
    fetch("/api/rate", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.rate === "number" && d.rate > 0) {
          rate = d.rate;
          rateListeners.forEach((l) => l());
        }
      })
      .catch(() => {});
  }
  return () => rateListeners.delete(cb);
}

export function useUsdRate(): number {
  return useSyncExternalStore(
    subscribeRate,
    () => rate,
    () => FALLBACK_RATE,
  );
}
