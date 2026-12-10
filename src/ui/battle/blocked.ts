/**
 * Why an action can't be used right now, as a short kind with an icon, so its
 * legality reads at a glance (designer, 2026-12-10). The reason text stays as
 * the tooltip and screen reader label. Kinds are sorted from the reason text
 * that options.ts writes, in one place.
 */

export type BlockKind = "ap" | "cooldown" | "target" | "resource" | "used" | "locked";

export interface Block {
  kind: BlockKind;
  /** Rounds left, for a cooldown. */
  n: number | null;
}

export function blockOf(reason: string): Block {
  const wait = /^Ready in (\d+)/.exec(reason);
  if (wait) return { kind: "cooldown", n: Number(wait[1]) };
  if (/\bAP\b/.test(reason)) return { kind: "ap", n: null };
  if (/Blood/.test(reason)) return { kind: "resource", n: null };
  if (/^Already/.test(reason)) return { kind: "used", n: null };
  if (/^(No |Nowhere|Only one|All have)/.test(reason)) return { kind: "target", n: null };
  return { kind: "locked", n: null };
}

/** 24×24 stroke paths. A kind in SLASHED also gets a diagonal line: "none left". */
export const BLOCK_PATHS: Record<BlockKind, string> = {
  ap: "M13 3 5 14h6l-1 7 8-11h-6z",
  cooldown: "M7 3h10M7 21h10M8 3v3l4 6-4 6v3M16 3v3l-4 6 4 6v3",
  target: "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v3M12 19v3M2 12h3M19 12h3",
  resource: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
  used: "M5 13l4 4 10-10",
  locked: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
};

export const SLASHED: ReadonlySet<BlockKind> = new Set(["ap", "target", "resource"]);
