// Small inline icons for resources: text-and-icons style, colored by CSS.

const box = { width: '1em', height: '1em', viewBox: '0 0 16 16', 'aria-hidden': true } as const;

/** A coin. */
export const GoldIcon = () => (
  <svg {...box} class="icon gold"><circle cx="8" cy="8" r="6.5" fill="currentColor" /><circle cx="8" cy="8" r="4.2" fill="none" stroke="#0006" stroke-width="1.2" /></svg>
);

/** A cog: salvaged parts for the Forge. */
export const ScrapIcon = () => (
  <svg {...box} class="icon scrap">
    <path fill="currentColor" fill-rule="evenodd" d="M6.8 1h2.4l.4 2a5 5 0 0 1 1.3.7l1.9-.7 1.2 2-1.5 1.4a5 5 0 0 1 0 1.5l1.5 1.4-1.2 2-1.9-.7a5 5 0 0 1-1.3.7l-.4 2H6.8l-.4-2a5 5 0 0 1-1.3-.7l-1.9.7-1.2-2 1.5-1.4a5 5 0 0 1 0-1.5L2 5l1.2-2 1.9.7A5 5 0 0 1 6.4 3zM8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z" />
  </svg>
);

/** A crystal: Relic Shards. */
export const ShardIcon = () => (
  <svg {...box} class="icon shard"><path fill="currentColor" d="M8 .8 12.6 6 8 15.2 3.4 6z" /><path fill="#fff3" d="M8 .8 12.6 6 8 7.4z" /></svg>
);

/** An open book: the Codex. */
export const CodexIcon = () => (
  <svg {...box} class="icon codex">
    <path fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" d="M8 4C6.4 2.8 4 2.5 1.5 2.8v9.7C4 12.2 6.4 12.5 8 13.7c1.6-1.2 4-1.5 6.5-1.2V2.8C12 2.5 9.6 2.8 8 4zm0 0v9.7" />
  </svg>
);

/** A hammer: salvage an item into Scrap. */
export const SalvageIcon = () => (
  <svg {...box} class="icon salvage">
    <g fill="currentColor" transform="rotate(-40 8 8)">
      <rect x="2.6" y="1.4" width="10.8" height="4.2" rx="0.8" />
      <rect x="6.9" y="5" width="2.2" height="10" rx="1" />
    </g>
  </svg>
);
