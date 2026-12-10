/** A small icon for why an action is unavailable (see blocked.ts). */

import { BLOCK_PATHS, blockOf, SLASHED } from "./blocked";

export function BlockBadge({ reason }: { reason: string }) {
  const b = blockOf(reason);
  return (
    <span class={`block ${b.kind}`} role="img" aria-label={reason} title={reason}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={BLOCK_PATHS[b.kind]} />
        {SLASHED.has(b.kind) ? <path d="M4 20 20 4" class="slash" /> : null}
      </svg>
      {b.n !== null ? <b>{b.n}</b> : null}
    </span>
  );
}
