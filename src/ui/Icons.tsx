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

// ---- character sheet tiles ----
const fillIcon = (cls: string, d: string) => () => (
  <svg {...box} class={`icon ${cls}`}><path fill="currentColor" d={d} /></svg>
);
const lineIcon = (cls: string, d: string) => () => (
  <svg {...box} class={`icon ${cls}`}><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d={d} /></svg>
);

/** A heart. */
export const HpIcon = fillIcon('hp', 'M8 14.2 2.4 8.6A3.4 3.4 0 0 1 8 4.3a3.4 3.4 0 0 1 5.6 4.3z');
/** A bubble shield. */
export const WardIcon = lineIcon('ward', 'M8 1.8c2 1.3 3.9 1.7 5.6 1.7 0 5.2-2 8.6-5.6 10.7C4.4 12.1 2.4 8.7 2.4 3.5c1.7 0 3.6-.4 5.6-1.7z');
/** A sword. */
export const PhysIcon = lineIcon('phys', 'M13.5 2.5 6.5 9.5M13.5 2.5l-.4 2.8L6.9 11.5M13.5 2.5l-2.8.4L4.5 9.1M3.6 9.6l2.8 2.8M5 11 2.5 13.5');
/** A four-point star. */
export const MagicIcon = fillIcon('magic', 'M8 1.2 9.5 6.5 14.8 8 9.5 9.5 8 14.8 6.5 9.5 1.2 8 6.5 6.5z');
/** A solid shield. */
export const ArmorIcon = fillIcon('armor', 'M8 1.5 13.6 3.4c0 5-1.8 8.7-5.6 11.1C4.2 12.1 2.4 8.4 2.4 3.4z');
/** A rune circle. */
export const ResistIcon = lineIcon('resist', 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 4.6v6.8M5.4 6.4 8 8l2.6-1.6');
/** Wind lines. */
export const EvadeIcon = lineIcon('evade', 'M2 5h7.5a2 2 0 1 0-2-2M2 8.5h10.5a2 2 0 1 1-2 2M2 12h5');
/** A crosshair. */
export const AimIcon = lineIcon('aim', 'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3zM8 1v4M8 11v4M1 8h4M11 8h4');
/** A burst. */
export const CritIcon = fillIcon('crit', 'M8 .8l1.4 4.3 4.2-1.8-2.2 4L15.2 9l-4.3.8 1.2 4.4L8 11.6l-4.1 2.6 1.2-4.4L.8 9l3.8-1.7-2.2-4 4.2 1.8z');

// ---- class emblems (48 × 48) ----
const EMBLEMS: Record<string, string> = {
  // crossed axes
  ravager: 'M12 40 34 12M36 40 14 12M30 10c4-2 8-1 10 2l-6 8c-2-2-5-5-4-10zM18 10c-4-2-8-1-10 2l6 8c2-2 5-5 4-10z',
  // a pistol
  pistoleer: 'M8 16h30v7H22l-2 4h-5l-3 12H6l4-16H8zM38 16v-3M26 23c0 3 2 4 4 4',
  // a flame
  zealot: 'M24 42c-8 0-13-6-13-13 0-8 7-11 8-19 5 4 6 9 5 13 2-1 4-4 4-7 6 5 8 9 8 13 0 7-5 13-12 13zM24 42c-3 0-5-3-5-6 0-4 4-5 5-9 3 3 5 5 5 9 0 3-2 6-5 6z',
  // a crescent
  obsidian: 'M30 7a17 17 0 1 0 11 27A14 14 0 1 1 30 7zM34 14l1.5 3 3 1.5-3 1.5L34 23l-1.5-3-3-1.5 3-1.5z',
};
const EMBLEM_DEFAULT = 'M24 6 40 24 24 42 8 24z';

/** The class emblem in the character sheet's identity block. */
export function Emblem({ id }: { id: string }) {
  return (
    <svg width="64" height="64" viewBox="0 0 48 48" aria-hidden="true" class="emblem-svg">
      <path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d={EMBLEMS[id] ?? EMBLEM_DEFAULT} />
    </svg>
  );
}

/** Two bars: pause. */
export const PauseIcon = () => (
  <svg {...box} class="icon pause"><rect x="3.5" y="2.5" width="3" height="11" rx="0.8" fill="currentColor" /><rect x="9.5" y="2.5" width="3" height="11" rx="0.8" fill="currentColor" /></svg>
);

// ---- item bases (24 × 24, line icons) ----
const ITEM_PATHS: Record<string, string> = {
  sword: 'M20 4 9.5 14.5M20 4h-4L7.8 12.2M20 4v4l-8.2 8.2M6 13l5 5M8.5 15.5 4 20',
  mace: 'M4 20l7.5-7.5M15 5a4 4 0 1 1 0 8 4 4 0 1 1 0-8M15 2.5V5M21.5 9H19M15 15.5V13M10.5 4.5l1.7 1.7M19.5 4.5l-1.7 1.7M19.5 13.5l-1.7-1.7',
  greataxe: 'M3.5 21.5 18 7M11 2.5c-3 3-3 7.5 0 10.5l4.5-4.5zM22 13.5c-3 3-7.5 3-10.5 0L16 9z',
  dagger: 'M18 6 10.5 13.5M18 6h-2.6l-5.4 5.4M18 6v2.6l-5.4 5.4M7.5 12l4.5 4.5M9.7 14.3 6 18',
  gun: 'M3 8h17v4h-8l-1.2 2.5H8L6.5 20H3.5L5 12H3zM20 8V6.5M12 12c0 1.4.8 2 1.8 2',
  bow: 'M7 3c8 3 8 15 0 18M7 3v18M3.5 12H19M16 9l3 3-3 3',
  wand: 'M5 19 14.5 9.5M18 3l.8 2.2L21 6l-2.2.8L18 9l-.8-2.2L15 6l2.2-.8z',
  staff: 'M5 21 15.5 7.5M18 2.8a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 1 1 0-5.4M18 1v.8M22.2 5.5h-.8M14.6 2.2l.6.6',
  shield: 'M12 3l7 2.5c0 6.5-2.6 11-7 13.5C7.6 16.5 5 12 5 5.5zM12 3v16M7 9.5h10',
  focus: 'M12 5a5 5 0 1 1 0 10 5 5 0 1 1 0-10M8 21h8M10.2 15.3 9.5 21M13.8 15.3l.7 5.7M10.5 8.5c.5-.8 1.2-1.2 2-1.3',
  charm: 'M7 3c0 4 2.5 6 5 7 2.5-1 5-3 5-7M12 10l3.5 4.5L12 20l-3.5-5.5z',
  plate: 'M8 3h8l4 3-2 4v10H6V10L4 6zM12 3v17M6 10h12M6 15h12',
  leather: 'M8 3l4 3 4-3 4 3-2 4v10H6V10L4 6zM12 6v14M10.5 9.5h3M10.5 13h3M10.5 16.5h3',
  trinket: 'M12 3a5 5 0 1 1 0 10 5 5 0 1 1 0-10M12 6l1.5 2-1.5 2-1.5-2zM9.5 12.5 8 21l4-2.5 4 2.5-1.5-8.5',
  robes: 'M9 3h6l2 4 3 14H4L7 7zM7.3 11h9.4M12 11v10',
};
const SLOT_PLACEHOLDER: Record<string, string> = { main: 'sword', off: 'shield', armor: 'plate' };

/** An item's icon by its base; with no item, a dim outline of the slot. */
export function ItemIcon({ base, slot }: { base?: string; slot?: string }) {
  const key = base ?? SLOT_PLACEHOLDER[slot ?? 'main'];
  return (
    <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" class="icon item">
      <path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d={ITEM_PATHS[key] ?? ITEM_PATHS.sword} />
    </svg>
  );
}

// ---- god symbols (24 × 24, filled) ----
const GOD_SYMBOLS: Record<string, string> = {
  // Artio: a bear's paw
  primal: '<ellipse cx="12" cy="16" rx="5" ry="4.2"/><ellipse cx="5.2" cy="10.5" rx="1.9" ry="2.4"/><ellipse cx="9.4" cy="6.8" rx="2" ry="2.6"/><ellipse cx="14.6" cy="6.8" rx="2" ry="2.6"/><ellipse cx="18.8" cy="10.5" rx="1.9" ry="2.4"/>',
  // Ptah: a gear
  machina: '<path fill-rule="evenodd" d="M10.6 2h2.8l.5 2.6 1.9.8 2.2-1.5 2 2-1.5 2.2.8 1.9 2.6.5v2.8l-2.6.5-.8 1.9 1.5 2.2-2 2-2.2-1.5-1.9.8-.5 2.6h-2.8l-.5-2.6-1.9-.8-2.2 1.5-2-2 1.5-2.2-.8-1.9L2 13.4v-2.8l2.6-.5.8-1.9-1.5-2.2 2-2 2.2 1.5 1.9-.8zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/>',
  // Amaterasu: the sun
  devotion: '<circle cx="12" cy="12" r="4.2"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  // Chernobog: a black sun in eclipse
  umbra: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM14 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/>',
};

/** A god's symbol, by god id (primal, machina, devotion, umbra). */
export const GodIcon = ({ god }: { god: string }) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" class="icon god" fill="currentColor"
    dangerouslySetInnerHTML={{ __html: GOD_SYMBOLS[god] ?? '' }} />
);

// ---- pronoun symbols (24 × 24, line; GM a, GN a) ----
const PRONOUN_PATHS: Record<string, string> = {
  he: 'M10 8a6 6 0 1 1 0 12 6 6 0 0 1 0-12M14.3 9.7 20 4M14.5 4H20v5.5', // ♂
  she: 'M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12M12 15v7M8.5 18.5h7', // ♀
  they: 'M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12M12 15v7', // ⚲ neuter
  it: 'M12 4.5 19.5 12 12 19.5 4.5 12z', // ◇
};

/** A character's pronoun as a symbol; the words are in the tooltip. */
export const PronounIcon = ({ p, title }: { p: string; title: string }) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" class="icon pronoun-icon" role="img" aria-label={title}>
    <title>{title}</title>
    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d={PRONOUN_PATHS[p] ?? ''} />
  </svg>
);
