/**
 * Saves (TECH.md "Save after every command"): one text blob holding the
 * version, the run seed, the current state, and the command list since the run
 * began (for bug reports and replays). A save from another SAVE_VERSION is
 * discarded, not migrated, until there are real players.
 */

export interface SaveFile<S, C> {
  version: number;
  seed: string;
  state: S;
  commands: C[];
}

export type ParsedSave<S, C> =
  | { ok: true; save: SaveFile<S, C> }
  | { ok: false; reason: "version" | "corrupt" };

export function serializeSave<S, C>(save: SaveFile<S, C>): string {
  return JSON.stringify(save);
}

export function parseSave<S, C>(text: string, expectedVersion: number): ParsedSave<S, C> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, reason: "corrupt" };
  }
  if (!data || typeof data !== "object") return { ok: false, reason: "corrupt" };
  const d = data as Record<string, unknown>;
  if (typeof d.version !== "number") return { ok: false, reason: "corrupt" };
  if (d.version !== expectedVersion) return { ok: false, reason: "version" };
  if (
    typeof d.seed !== "string" ||
    !Array.isArray(d.commands) ||
    !d.state ||
    typeof d.state !== "object"
  ) {
    return { ok: false, reason: "corrupt" };
  }
  return { ok: true, save: d as unknown as SaveFile<S, C> };
}
