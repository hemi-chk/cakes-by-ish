"use client";

// "Save your details for next time?" (CLAUDE.md "Guest ordering"). Kept only in the customer's own
// browser to prefill the next checkout; nothing extra is stored on the server.

export type SavedDetails = {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
};

const STORAGE_KEY = "cakes-by-ish-details-v1";

export function loadSavedDetails(): SavedDetails | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<SavedDetails>;
    return {
      customerName: String(v.customerName ?? ""),
      customerPhone: String(v.customerPhone ?? ""),
      customerEmail: String(v.customerEmail ?? ""),
      address: String(v.address ?? ""),
    };
  } catch {
    return null;
  }
}

export function saveDetails(details: SavedDetails) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(details));
  } catch {
    // Storage blocked: they'll just type it again next time.
  }
}

export function forgetSavedDetails() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** True when the saved details already match, so there's no need to ask again. */
export function sameAsSaved(saved: SavedDetails | null, next: SavedDetails) {
  return (
    !!saved &&
    saved.customerName === next.customerName &&
    saved.customerPhone === next.customerPhone &&
    saved.customerEmail === next.customerEmail &&
    (next.address === "" || saved.address === next.address)
  );
}
