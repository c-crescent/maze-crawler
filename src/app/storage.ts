import { seedFromBytes } from "../core/seed";
import type { SaveStore } from "../core/session";

const SAVE_KEY = "maze-crawler.save";

/** The one localStorage key (TECH.md). Storage errors (private mode, full quota) never crash the game. */
export function localSaveStore(key = SAVE_KEY): SaveStore {
  return {
    read() {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    write(text) {
      try {
        localStorage.setItem(key, text);
      } catch (err) {
        console.warn("Save failed", err);
      }
    },
    clear() {
      try {
        localStorage.removeItem(key);
      } catch {
        // Nothing to clear.
      }
    },
  };
}

/** A fresh run seed from the browser's crypto RNG (core may not use Math.random). */
export function newSeed(): string {
  return seedFromBytes(crypto.getRandomValues(new Uint8Array(8)));
}
