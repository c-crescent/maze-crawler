/**
 * Player settings, kept in their own localStorage key apart from the run save
 * (a cleared run keeps them). For now: which action layout to use.
 */

/** "auto": the list in landscape, the wheel in portrait (designer, 2026-12-11). */
export type LayoutPref = "auto" | "list" | "wheel";
export type Layout = "list" | "wheel";

export interface Settings {
  layout: LayoutPref;
}

export const DEFAULT_SETTINGS: Settings = { layout: "auto" };

export const LAYOUT_PREFS: readonly LayoutPref[] = ["auto", "list", "wheel"];

const SETTINGS_KEY = "maze-crawler.settings";

/** What the action area really uses, given the preference and the screen's shape. */
export function resolveLayout(pref: LayoutPref, landscape: boolean): Layout {
  if (pref === "auto") return landscape ? "list" : "wheel";
  return pref;
}

/** Reads stored text; anything unreadable or unknown falls back to the defaults. */
export function parseSettings(text: string | null): Settings {
  if (!text) return DEFAULT_SETTINGS;
  try {
    const raw: unknown = JSON.parse(text);
    const layout = (raw as { layout?: unknown } | null)?.layout;
    return LAYOUT_PREFS.includes(layout as LayoutPref)
      ? { layout: layout as LayoutPref }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function loadSettings(): Settings {
  try {
    return parseSettings(localStorage.getItem(SETTINGS_KEY));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn("Settings not saved", err);
  }
}
