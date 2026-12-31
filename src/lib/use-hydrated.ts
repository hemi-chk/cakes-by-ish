"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during the server render and hydration, true after. For UI that depends on browser storage. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
