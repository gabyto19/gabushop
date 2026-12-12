"use client";

import { useSyncExternalStore } from "react";
import { emptyProfile, getSnapshot, subscribe as subscribeStore, update } from "./store";
import type { Account, Profile } from "./types";

// Signed-in shopper + profile sync. While signed in, the profile in the local
// store is mirrored to the account so it follows the shopper across devices.

interface AccountState {
  ready: boolean; // false until the first "who am I" answer
  enabled: boolean;
  user: Account | null;
}

const serverState: AccountState = { ready: false, enabled: true, user: null };
let state = serverState;
const listeners = new Set<() => void>();
let started = false;
let lastSynced: string | null = null; // profile JSON the server is known to have
let pushTimer: ReturnType<typeof setTimeout> | undefined;

function set(next: Partial<AccountState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

const isEmpty = (p: Profile) =>
  !p.sizes.shirt && !p.sizes.pants && !p.sizes.shoes && !p.vehicles.length && !p.kids.length && !p.pets.length;

function push() {
  const profile = getSnapshot().profile;
  lastSynced = JSON.stringify(profile);
  fetch("/api/account/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: lastSynced,
  }).catch(() => {
    lastSynced = null; // retry on the next change
  });
}

/** After sign-in: the account's profile wins; a brand-new account adopts what was entered as a guest. */
function adopt(serverProfile: Profile) {
  if (isEmpty(serverProfile)) {
    lastSynced = JSON.stringify(serverProfile);
    if (!isEmpty(getSnapshot().profile)) push();
  } else {
    lastSynced = JSON.stringify(serverProfile);
    update(() => ({ profile: serverProfile }));
  }
}

function onLocalChange() {
  if (!state.user || JSON.stringify(getSnapshot().profile) === lastSynced) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, 800);
}

function start() {
  if (started) return;
  started = true;
  subscribeStore(onLocalChange);
  fetch("/api/account", { cache: "no-store" })
    .then((r) => r.json())
    .then((d) => {
      set({ ready: true, enabled: d.enabled, user: d.user });
      if (d.user) adopt({ ...emptyProfile, ...d.profile });
    })
    .catch(() => set({ ready: true }));
}

export function useAccount(): AccountState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      start();
      return () => listeners.delete(cb);
    },
    () => state,
    () => serverState,
  );
}

export type AuthError = "wrong" | "taken" | "invalid" | "generic";

/** Signs in or registers. Returns null on success, otherwise why it failed. */
export async function authenticate(
  mode: "login" | "register",
  fields: { name?: string; email: string; password: string },
): Promise<AuthError | null> {
  try {
    const res = await fetch(`/api/account/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    const body = await res.json();
    if (!res.ok) return ["wrong", "taken", "invalid"].includes(body.error) ? body.error : "generic";
    set({ ready: true, user: body.user });
    adopt({ ...emptyProfile, ...body.profile });
    return null;
  } catch {
    return "generic";
  }
}

export async function signOut() {
  clearTimeout(pushTimer);
  await fetch("/api/account/logout", { method: "POST" }).catch(() => {});
  set({ user: null });
  lastSynced = null;
  // The profile and order history belong to the account: do not leave them on a shared device.
  update(() => ({ profile: emptyProfile, orders: [] }));
}
