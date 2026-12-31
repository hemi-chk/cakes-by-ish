"use client";

import { useSyncExternalStore } from "react";

// The cart lives in the customer's browser (CLAUDE.md "Guest ordering"). Names and prices are copied in so
// the cart can be shown without a request, but they are for display only: checkout looks them up again.

export type CartCupcake = {
  cupcakeTypeId: number;
  name: string;
  unitPrice: number; // pence
  quantity: number;
};

export type CartItem = {
  id: string; // random, so the same cake can be added twice with different messages
  kind: "cake" | "cupcakes"; // "cupcakes" = a box of cupcakes on its own (no cake)
  cakeId: number | null; // null for a cupcake box
  name: string;
  href: string;
  imageKey: string | null;
  imageAlt: string | null;
  unitPrice: number; // pence, the cake's price (0 for a cupcake box)
  message: string;
  cupcakes: CartCupcake[];
};

const STORAGE_KEY = "cakes-by-ish-cart-v1";
const EMPTY: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY;

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY; // storage blocked (private mode, settings)
  }
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    // Carts saved before cupcake boxes existed have no "kind": they're all cakes.
    cachedItems = Array.isArray(parsed) ? (parsed as CartItem[]).map((i) => ({ ...i, kind: i.kind ?? "cake" })) : EMPTY;
  } catch {
    cachedItems = EMPTY;
  }
  return cachedItems;
}

function write(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or blocked: the change is lost on reload, nothing else we can do here.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other open tabs in step.
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function addCartItem(item: Omit<CartItem, "id">) {
  write([...read(), { ...item, id: crypto.randomUUID() }]);
}

export function removeCartItem(id: string) {
  write(read().filter((i) => i.id !== id));
}

export function clearCart() {
  write([]);
}

/** Price of one cart line: the cake plus its cupcakes, in pence. */
export function cartItemTotal(item: Pick<CartItem, "unitPrice" | "cupcakes">) {
  return item.unitPrice + item.cupcakes.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);
}

/** The cart's items. Empty on the server and on the first render, then the stored cart. */
export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
