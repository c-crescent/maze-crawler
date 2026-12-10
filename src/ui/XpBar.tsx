/** A thin bar of the XP into the current level; nothing at the cap (designer's call U2). */

import { xpProgress } from "../core/progress/xp";

export function XpBar({ xp }: { xp: number }) {
  const p = xpProgress(xp);
  if (p.need === 0) return null;
  const pct = Math.round((100 * p.into) / p.need);
  return (
    <span class="bar xp-bar" role="img" aria-label={`${pct}% of the way to the next level`}>
      <span style={{ width: `${pct}%` }} />
    </span>
  );
}
