import { createJSONStorage, StateStorage } from "zustand/middleware";

const memoryFallback = new Map<string, string>();

const memoryStorage: StateStorage = {
  getItem: (name) => memoryFallback.get(name) ?? null,
  setItem: (name, value) => {
    memoryFallback.set(name, value);
  },
  removeItem: (name) => {
    memoryFallback.delete(name);
  },
};

function resolveNativeAsyncStorage(): StateStorage | null {
  try {
    // Dynamic require avoids compile-time failure if native package is not yet installed
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require("@react-native-async-storage/async-storage");
    const asyncStorage = mod?.default ?? mod;
    if (
      asyncStorage &&
      typeof asyncStorage.getItem === "function" &&
      typeof asyncStorage.setItem === "function" &&
      typeof asyncStorage.removeItem === "function"
    ) {
      return asyncStorage as StateStorage;
    }
  } catch {
    // Package not installed or running in non-RN environment
  }
  return null;
}

/**
 * Cross-platform StateStorage adapter:
 * - Web: window.localStorage
 * - Native (iOS/Android): @react-native-async-storage/async-storage (when available)
 * - Fallback (SSR/Node/tests): in-memory Map storage
 */
export const storageAdapter: StateStorage = {
  getItem: (name) => {
    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      return window.localStorage.getItem(name);
    }
    const native = resolveNativeAsyncStorage();
    if (native) {
      return native.getItem(name);
    }
    return memoryStorage.getItem(name);
  },
  setItem: (name, value) => {
    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      window.localStorage.setItem(name, value);
      return;
    }
    const native = resolveNativeAsyncStorage();
    if (native) {
      return native.setItem(name, value);
    }
    return memoryStorage.setItem(name, value);
  },
  removeItem: (name) => {
    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      window.localStorage.removeItem(name);
      return;
    }
    const native = resolveNativeAsyncStorage();
    if (native) {
      return native.removeItem(name);
    }
    return memoryStorage.removeItem(name);
  },
};

export const zustandStorage = createJSONStorage(() => storageAdapter);
