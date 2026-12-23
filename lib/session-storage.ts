import type { StateStorage } from "zustand/middleware";

/** sessionStorage when usable, otherwise an in-memory fallback. */
export function getStorage(): StateStorage {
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
