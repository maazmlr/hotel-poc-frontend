"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import { emptyGuest } from "@/lib/booking/schemas";
import type { ConfirmedRef, GuestDetails } from "@/types/booking";

interface BookingStore {
  guest: GuestDetails;
  /** Reference and email of the last created booking (for lookup only). */
  lastConfirmed: ConfirmedRef | null;
  /**
   * Set when a create attempt had an unknown outcome. Holds the attempt key
   * (room, rate, dates, email) so Confirm stays locked across reloads.
   */
  unknownLock: string | null;
  /** Transient (not persisted): a booking was just created and we are navigating away. */
  redirecting: boolean;
  /** True once sessionStorage has been read (avoids SSR/hydration mismatch). */
  hydrated: boolean;
  setGuest: (guest: GuestDetails) => void;
  clearGuest: () => void;
  setConfirmed: (booking: ConfirmedRef | null) => void;
  setUnknownLock: (key: string | null) => void;
  setRedirecting: (value: boolean) => void;
  /** Clear guest details, the last booking record and any unknown-outcome lock. */
  clearAll: () => void;
}

/** sessionStorage when usable, otherwise an in-memory fallback. */
function getStorage(): StateStorage {
  try {
    const probe = "__cove_probe__";
    window.sessionStorage.setItem(probe, probe);
    window.sessionStorage.removeItem(probe);
    return window.sessionStorage;
  } catch {
    const memory = new Map<string, string>();
    return {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => void memory.set(key, value),
      removeItem: (key) => void memory.delete(key),
    };
  }
}

/**
 * Guest details live only in sessionStorage (never in the URL) and are not
 * cleared by edits to dates, occupancy or room. Hydration is manual: call
 * `useBookingStore.persist.rehydrate()` from an effect.
 */
export const useBookingStore = create<BookingStore>()(
  persist(
    (set) => ({
      guest: emptyGuest,
      lastConfirmed: null,
      unknownLock: null,
      redirecting: false,
      hydrated: false,
      setGuest: (guest) => set({ guest }),
      clearGuest: () => set({ guest: emptyGuest }),
      setConfirmed: (lastConfirmed) => set({ lastConfirmed }),
      setUnknownLock: (unknownLock) => set({ unknownLock }),
      setRedirecting: (redirecting) => set({ redirecting }),
      clearAll: () => set({ guest: emptyGuest, lastConfirmed: null, unknownLock: null }),
    }),
    {
      name: "cove-house-booking-v2",
      storage: createJSONStorage(getStorage),
      skipHydration: true,
      partialize: (state) => ({
        guest: state.guest,
        lastConfirmed: state.lastConfirmed,
        unknownLock: state.unknownLock,
      }),
      onRehydrateStorage: () => () => {
        useBookingStore.setState({ hydrated: true });
      },
    },
  ),
);

/** Read persisted state; always ends with `hydrated: true`, even on failure. */
export function hydrateBookingStore(): void {
  try {
    void Promise.resolve(useBookingStore.persist?.rehydrate()).finally(() =>
      useBookingStore.setState({ hydrated: true }),
    );
  } catch {
    useBookingStore.setState({ hydrated: true });
  }
}
