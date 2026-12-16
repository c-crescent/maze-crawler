// Small inline icons for resources: text-and-icons style, colored by CSS.
import type { SkillIconKey } from '../content/skillInfo';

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
  // Wildwalker: an antlered head
  wildwalker: 'M24 40c-4 0-7-4-7-9 0-4 3-7 7-7s7 3 7 7c0 5-3 9-7 9zM17 24c-4-3-6-8-5-14M12 16l-5-2M14 20l-6 1M31 24c4-3 6-8 5-14M36 16l5-2M34 20l6 1M21 31h.01M27 31h.01',
  // Rustmancer: a cog with a lightning bolt
  rustmancer: 'M21 6h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v6l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-6l5-1 2-4-3-4 4-4 4 3 4-2zM26 15l-6 10h7l-5 9',
  // Justiciar: a shield with scales
  justiciar: 'M24 5l15 5c0 15-5 25-15 32C14 35 9 25 9 10zM24 13v20M16 18h16M16 18l-3 7h6zM32 18l-3 7h6zM20 33h8',
  // Stalker: a hood over a dagger
  stalker: 'M10 30c0-14 6-23 14-23s14 9 14 23M16 30c0-9 3-15 8-15s8 6 8 15M24 22v20M20 34h8M24 42l-2-3h4z',
  // Augur: a wheel with an eye
  augur: 'M24 6a18 18 0 1 0 .01 0zM24 6v8M24 34v8M6 24h8M34 24h8M11 11l6 6M31 31l6 6M37 11l-6 6M17 31l-6 6M17 24c2-4 5-5 7-5s5 1 7 5c-2 4-5 5-7 5s-5-1-7-5zM24 24h.01',
  // Ironclad: a riveted helm with a visor slit
  ironclad: 'M10 38V22c0-9 6-15 14-15s14 6 14 15v16zM14 24h20M24 7v12M15 31h.01M33 31h.01M19 38v-5h10v5',
  // Penitent: a scourge (handle and three tails)
  penitent: 'M24 6v14M20 6h8M24 20c-6 4-9 10-10 20M24 20c0 6 0 12 0 20M24 20c6 4 9 10 10 20M14 40h.01M24 40h.01M34 40h.01',
  // Marrow: a skull over crossed bones
  marrow: 'M24 6c-7 0-12 5-12 11 0 4 2 6 4 7v4h16v-4c2-1 4-3 4-7 0-6-5-11-12-11zM19 16h.01M29 16h.01M22 28v-3M26 28v-3M10 34l28 8M10 42l28-8',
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
  // trinkets (0.2): a ring with a stone, a talisman on a cord, an amulet
  ring: 'M12 9.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12M12 12.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6M9.5 6 12 3l2.5 3L12 9.5z',
  talisman: 'M5 3c2 4 4.5 6 7 6s5-2 7-6M12 9v2M9 11h6l-1 5-2 5-2-5zM12 13.5v3',
  amulet: 'M12 3a5 5 0 1 1 0 10 5 5 0 1 1 0-10M12 6l1.5 2-1.5 2-1.5-2zM9.5 12.5 8 21l4-2.5 4 2.5-1.5-8.5',
};
const SLOT_PLACEHOLDER: Record<string, string> = { main: 'sword', off: 'shield', armor: 'plate', t1: 'trinket', t2: 'trinket' };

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

/** Horned skull: marks a boss on its battle card. */
export const BossIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" class="icon boss-icon" fill="currentColor">
    <path d="M2 3c1.5 3.5 3 5 5.2 5.6M22 3c-1.5 3.5-3 5-5.2 5.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
    <path fill-rule="evenodd" d="M12 5c-4.1 0-7 2.8-7 6.6 0 2.3 1.1 4 2.8 4.9V19a1 1 0 0 0 1 1h6.4a1 1 0 0 0 1-1v-2.5c1.7-.9 2.8-2.6 2.8-4.9C19 7.8 16.1 5 12 5zM9.2 10.4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zm5.6 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM12 14.6l-1 1.8h2zM10 17.4v2M12 17.4v2M14 17.4v2" />
  </svg>
);

/** Crown over a skull: marks a Warden, the end of a tier. */
export const WardenIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" class="icon boss-icon" fill="currentColor">
    <path d="M5 2.5l2.8 2.6L12 1.5l4.2 3.6L19 2.5l-.8 4.5H5.8z" />
    <path fill-rule="evenodd" d="M12 8c-3.9 0-6.6 2.5-6.6 6 0 2.1 1 3.6 2.6 4.4v2.1a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.1c1.6-.8 2.6-2.3 2.6-4.4 0-3.5-2.7-6-6.6-6zM9.4 12.8a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm5.2 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM12 16.8l-.9 1.6h1.8z" />
  </svg>
);

// ---- battle status symbols (24 × 24, filled) ----
const STATUS_SVG: Record<string, string> = {
  stun: '<path d="M12 2l1.6 4.5L18 5l-2 4.2L20.5 11l-4.5 1.3L18 17l-4.4-1.8L12 20l-1.6-4.8L6 17l2-4.7L3.5 11 8 9.2 6 5l4.4 1.5z"/>',
  silence: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 9h3l4-4v14l-4-4H4zM15.5 9l5 6M20.5 9l-5 6"/>',
  slow: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9"/>',
  dread: '<path d="M12 4C6.5 4 2.5 12 2.5 12s4 8 9.5 8 9.5-8 9.5-8-4-8-9.5-8zm0 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" fill-rule="evenodd"/><circle cx="12" cy="12" r="1.6"/>',
  up: '<path d="M12 4l7 8h-4.5v8h-5v-8H5z"/>',
  down: '<path d="M12 20l7-8h-4.5V4h-5v8H5z"/>',
  bleed: '<path d="M12 2.5C9 7 6.5 10 6.5 14a5.5 5.5 0 0 0 11 0c0-4-2.5-7-5.5-11.5z"/>',
  toxin: '<path fill-rule="evenodd" d="M9 2h6v2h-1v4.5l5 8.5a2.5 2.5 0 0 1-2.2 4H7.2A2.5 2.5 0 0 1 5 17l5-8.5V4H9zM8 15l-1.6 2.7c-.2.3 0 .8.5.8h10.2c.4 0 .7-.5.5-.8L16 15z"/>',
  leech: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M3.5 15c2-5 4-5 6 0s4 5 6 0 3-4 4-3"/><circle cx="20" cy="11.5" r="1.7"/>',
  rot: '<path d="M12 3a4 4 0 0 1 4 4c2.5 0 4.5 2 4.5 4.5S18.5 16 16 16H8c-2.5 0-4.5-2-4.5-4.5S5.5 7 8 7a4 4 0 0 1 4-4zM8 18h1.6v3H8zm3.2 0h1.6v3h-1.6zm3.2 0H16v3h-1.6z"/>',
  fire: '<path d="M12 2c1.5 3.5 5 5 5 9.5a5 5 0 0 1-10 0c0-2 1-3.3 2-4.3.2 1.8 1 2.8 2 3.3C10.5 7.5 11 4.5 12 2z"/>',
  water: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
  hunger: '<path d="M4 4l4 6-3 1 5 9-1-7 3-1-3-6zm9 0l3 6-2 1 4 9-.5-7 2.5-1-3-8z"/>',
  heat: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 15V9"/><circle cx="12" cy="17" r="2"/>',
  jam: '<path fill-rule="evenodd" d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/>',
  aim: '<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.8"/>',
  brand: '<path d="M12 2l2.5 5.5L20 8l-4 4.3 1 6.2-5-3-5 3 1-6.2L4 8l5.5-.5z"/>',
  ward: '<path d="M12 2.5l7.5 3V11c0 5-3.2 8.6-7.5 10.5C7.7 19.6 4.5 16 4.5 11V5.5z"/>',
  // 0.3: guard and cover (Justiciar), fade (Wailing Spirit), rivets, corrosion, the grave mark, salvage
  guard: '<path d="M12 2.5l7.5 3V11c0 5-3.2 8.6-7.5 10.5C7.7 19.6 4.5 16 4.5 11V5.5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v10M8 11h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  cover: '<path d="M3 20c1-6 4-9 9-9s8 3 9 9z"/><circle cx="12" cy="6" r="3.2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M2 13c3-5 7-7 10-7s7 2 10 7"/>',
  fade: '<path d="M12 3C8 3 5 6 5 10v10l2.3-1.8L9.6 20l2.4-1.8 2.4 1.8 2.3-1.8L19 20V10c0-4-3-7-7-7zM9.5 9a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" opacity="0.75"/>',
  rivet: '<circle cx="12" cy="8" r="5"/><path d="M10 12h4l-.6 9h-2.8z"/>',
  corrode: '<path d="M4 4h16v6c0 2-1.5 2-2 4s.5 3-1 4-2-1-3 0-.5 3-2 3-1-2-2-3-2.5 1-3.5-.5S7 13 5.5 12.5 4 11 4 10z"/>',
  mark: '<path d="M12 2a7 7 0 0 0-7 7c0 2.7 1.5 4.6 3 5.5V18h8v-3.5c1.5-.9 3-2.8 3-5.5a7 7 0 0 0-7-7zM9.5 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/><path d="M8 20h8v2H8z"/>',
  salvage: '<path fill-rule="evenodd" d="M10.2 2h3.6l.6 2.9a7.5 7.5 0 0 1 2 1.1l2.8-1 1.8 3.1-2.2 2a7.5 7.5 0 0 1 0 2.2l2.2 2-1.8 3.1-2.8-1a7.5 7.5 0 0 1-2 1.1l-.6 3h-3.6l-.6-3a7.5 7.5 0 0 1-2-1.1l-2.8 1-1.8-3.1 2.2-2a7.5 7.5 0 0 1 0-2.2l-2.2-2L4.8 5l2.8 1a7.5 7.5 0 0 1 2-1.1zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/>',
  // 0.4: Blur, Pressure, the wheel, Harvest, missing HP, disarm, control immunity, the Verdict, Darkness
  blur: '<path d="M12 3C7 3 3 12 3 12s4 9 9 9 9-9 9-9-4-9-9-9z" opacity="0.45"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 4l16 16"/>',
  soul: '<path d="M12 2c1 4 6 6 6 11.5a6 6 0 0 1-12 0C6 11 7.500 9.500 8.500 8c.6 1.200 1.200 1.800 2 2 .6-2.600.3-5.200 1.500-8z"/><circle cx="10" cy="14" r="1.200" fill="#1b1516"/><circle cx="14" cy="14" r="1.200" fill="#1b1516"/>',
  pressure: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 13l4-4M9 3h6"/>',
  wheel: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="1.8" d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/><circle cx="12" cy="12" r="2.4"/>',
  'wheel-next': '<path fill-rule="evenodd" d="M12 5C6.5 5 2.5 12 2.5 12s4 7 9.5 7 9.5-7 9.5-7S17.5 5 12 5zm0 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z"/>',
  harvest: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 21L15 7M15 7c-2-3 1-5 4-4 2 1 3 4 0 6-2 1-3 0-4-2z"/><path d="M15 7c2 2 3 6 1 9-1-3-2-5-4-6z"/>',
  missing: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 21s-8-5-8-11h16c0 6-8 11-8 11z"/>',
  disarm: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 19 17 7M14 4l6 6M3 3l18 18"/>',
  immune: '<path d="M12 2.5l7.5 3V11c0 5-3.2 8.6-7.5 10.5C7.7 19.6 4.5 16 4.5 11V5.5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  verdict: '<path d="M4 9l6-6 3 3-6 6zM10 11l3 3-1.5 1.5-3-3zM14.5 10.5 21 17l-2 2-6.5-6.5zM3 21h10v-2H3z"/>',
  dark: '<path d="M14 3a9 9 0 1 0 7 13A7.5 7.5 0 0 1 14 3z"/>',
  link: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 14l4-4M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2"/>',
  // Wildwalker forms
  'form-human': '<circle cx="12" cy="6.5" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0z"/>',
  'form-bear': '<circle cx="6.5" cy="6" r="3"/><circle cx="17.5" cy="6" r="3"/><path d="M12 5c-4.5 0-8 3.5-8 8.5S7.5 21 12 21s8-3 8-7.5S16.5 5 12 5zm-3 6.5a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zm6 0a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zM12 15.5l1.6 1.5h-3.2z" fill-rule="evenodd"/>',
  'form-wolf': '<path fill-rule="evenodd" d="M4 2l4.5 5h7L20 2l.5 9-3 7L12 22l-5.5-4-3-7zm5 10a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 9 12zm6 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm-3 5l-1.5 1.5h3z"/>',
  'form-stag': '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M9 9C6 7 5 4 5.5 2M6.5 5.5 3 4.5M9 9 8 5M15 9c3-2 4-5 3.5-7M17.5 5.5 21 4.5M15 9l1-4"/><path d="M8 9h8l-1.5 8L12 21l-2.5-4z"/>',
  // enemy roles
  'role-bruiser': '<g transform="rotate(-40 12 12)"><rect x="5" y="3" width="14" height="7" rx="1.2"/><rect x="10.6" y="10" width="2.8" height="11.5" rx="1"/></g>',
  'role-tank': '<path d="M12 3l7 2.5c0 6.5-2.6 11-7 13.5C7.6 16.5 5 12 5 5.5z"/>',
  'role-caster': '<path d="M12 2l2 5 5 .5-4 3.5 1.3 5L12 13.3 7.7 16 9 11 5 7.5l5-.5z"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 16v6"/>',
  'role-archer': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 3c7 2 7 16 0 18M6 3v18M3 12h17M17 9l3 3-3 3"/>',
  'role-special': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 12a2 2 0 1 1 2-2c0 3-3 5-6 4.5S3 11 4 7.5 9 2.5 13 3s7 4 7 8-3 8-7.5 8.5"/>',
  // elite modifiers (0.5)
  'mod-hasted': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 5l7 7-7 7M12 5l7 7-7 7"/>',
  'mod-armored': '<path d="M12 2.5l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6z"/>',
  'mod-vampiric': '<path d="M5 4h14v4c0 1-.6 2-1.5 2.4L16 18l-2-7h-4l-2 7-1.500-7.6C5.600 10 5 9 5 8z"/>',
  'mod-warded': '<circle fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  'mod-thorned': '<path d="M12 1.500l2 6 5.500-3-3 5.500 6 2-6 2 3 5.500-5.500-3-2 6-2-6-5.500 3 3-5.500-6-2 6-2-3-5.500 5.500 3z"/>',
  'mod-frenzied': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 3l-2 18M12 3l-2 18M18 3l-2 18"/>',
  'mod-regenerating': '<path d="M9.500 3h5v6.500H21v5h-6.500V21h-5v-6.500H3v-5h6.500z"/>',
  'mod-commander': '<path d="M5 2h2v20H5zM8 3h12l-3.500 4.500L20 12H8z"/>',
  'mod-volatile': '<circle cx="10.500" cy="14.500" r="7"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15.500 9.500l2.500-3M18 6.500c1-2 2.500-2 3.500-1"/>',
  'mod-marksman': '<circle fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" cx="12" cy="12" r="7"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  'mod-arcane': '<path d="M12 1.500c1 6.500 3.500 9.500 10.500 10.500-7 1-9.500 4-10.500 10.500C11 16 8.500 13 1.500 12 8.500 11 11 8 12 1.500z"/>',
  'mod-dreadful': '<path fill-rule="evenodd" d="M12 3c-4.500 0-8 3.200-8 7.500 0 2.600 1.300 4.300 3 5.300V21h2.500v-3h1.500v3h2v-3h1.500v3H17v-5.200c1.700-1 3-2.700 3-5.300C20 6.200 16.500 3 12 3zM8.800 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm6.400 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
  // rooms ahead (AH c)
  'node-fight': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 4l11 11M20 4L9 15M13 17l4 4M11 17l-4 4M15 15l2 2M9 15l-2 2"/>',
  'node-elite': '<path d="M12 2l2.6 6.2L21 9l-5 4.4L17.5 21 12 17.3 6.5 21 8 13.4 3 9l6.4-.8z"/>',
  'node-treasure': '<path fill-rule="evenodd" d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1H3zm0 3h18v7H3zm7.5 0v3h3v-3z"/>',
  'node-rest': '<path d="M12 3c1 3 4 4 4 7.5a4 4 0 0 1-8 0C8 8 10 7 12 3z"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 20l16-3M4 17l16 3"/>',
  'node-shrine': '<path d="M12 2l3 4h-6zM7 7h10v2H7zm1 3h2v8H8zm6 0h2v8h-2zM5 19h14v2H5z"/>',
  'node-event': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 9a3 3 0 1 1 4 2.8c-.8.3-1 1-1 1.7V15"/><circle cx="12" cy="18.5" r="1.3"/>',
  'node-merchant': '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6.5l1.5 4h-3zM10.5 13.5h3l-1.5 4z"/>',
  'node-recruit': '<circle cx="12" cy="7.5" r="4"/><path d="M4 21a8 8 0 0 1 16 0z"/>',
  'node-boss': '<path d="M12 3c-4.4 0-8 3.2-8 7.5 0 2.6 1.3 4.3 3 5.3V19h10v-3.2c1.7-1 3-2.7 3-5.3C20 6.2 16.4 3 12 3zM9 9.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zm6 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM3 2l3.5 3.5-1.4 1.4L2 4zm18 0l1 2-3.1 2.9-1.4-1.4z"/>',
  'node-warden': '<path d="M5 2l2.5 3L12 2l4.5 3L19 2v5H5zM12 8c-4.4 0-8 2.5-8 6.5 0 2.3 1.3 3.8 3 4.6V22h10v-2.9c1.7-.8 3-2.3 3-4.6C20 10.5 16.4 8 12 8zm-3 4.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zm6 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z"/>',
  'node-fork': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 22V13M12 13L5 5M12 13l7-8M5 5v4M5 5h4M19 5v4M19 5h-4"/>',
  'node-unknown': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 9a3 3 0 1 1 4 2.8c-.8.3-1 1-1 1.7V15"/><circle cx="12" cy="18.5" r="1.3"/>',
  'turn-left': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M14 20V12a4 4 0 0 0-4-4H5M8 4L4 8l4 4"/>',
  'turn-right': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M10 20V12a4 4 0 0 1 4-4h5M16 4l4 4-4 4"/>',
  // fallen
  grave: '<path fill-rule="evenodd" d="M7 21V10a5 5 0 0 1 10 0v11zM11 8.5v2H9v2h2v4h2v-4h2v-2h-2v-2z"/>',
};

/** A filled battle symbol by key (statuses, enemy roles, grave). */
export const StatusIcon = ({ k }: { k: string }) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" class="icon status-icon" fill="currentColor"
    dangerouslySetInnerHTML={{ __html: STATUS_SVG[k] ?? STATUS_SVG.down }} />
);

// ---- camp buildings (24 × 24) ----
const CAMP_ICONS: Record<string, string> = {
  // a campfire: flame over crossed logs
  camp: '<path d="M12 2.5c.8 2.8 4.2 4.3 4.2 8.3a4.2 4.2 0 0 1-8.4 0c0-1.9.9-3.2 2-4.1 0 1.6.8 2.6 2 2.9-.9-2.4-.8-4.7.2-7.1z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 21.2 20 17M4 17l16 4.2"/>',
  // the Tent: where the party is chosen
  tent: '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="M2.5 20.5 12 4l9.5 16.5zM12 4v-1.5M12 20.5l-2.6-7h5.2zM12 2.5l3.5 1.2L12 5"/>',
  // the Shrines: a standing stone with a star
  shrines: '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="M7 20.5V8.5a5 5 0 0 1 10 0v12M4 20.5h16"/><path d="M12 7.6l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/>',
  // the Forge: an anvil
  forge: '<path d="M2.5 7h13.5c.3 2.4 2.2 3.4 5.5 3.4V12c-3.2 0-5.4.7-6.4 2.4h-1.4v2.1h2.8V20H7.5v-3.5h2.8v-2.1H9C7.6 12 5.5 10.6 2.5 10.2z"/>',
  // the Quartermaster: a supply crate
  quartermaster: '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M3 7.5 12 3.5l9 4v9.5l-9 4-9-4zM3 7.5l9 4 9-4M12 11.5V21M7.5 5.5l9 4v3.5"/>',
  // the Waygate: an arch with an inner door
  waygate: '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M5 21V10a7 7 0 0 1 14 0v11M2.5 21h19M9 21v-7.5a3 3 0 0 1 6 0V21"/><circle cx="12" cy="6.2" r="1.1"/>',
};

/** A camp building's symbol. */
export const CampIcon = ({ k }: { k: string }) => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" class="icon camp-icon" fill="currentColor"
    dangerouslySetInnerHTML={{ __html: CAMP_ICONS[k] ?? '' }} />
);

// ---- skill icons (16 × 16, line): what kind of skill it is (content/skillInfo.ts) ----
const SKILL_PATHS: Record<SkillIconKey | 'empty', string> = {
  hit: 'M13.5 2.5 6.5 9.5M13.5 2.5l-.4 2.8L6.9 11.5M13.5 2.5l-2.8.4L4.5 9.1M3.6 9.6l2.8 2.8M5 11 2.5 13.5',
  shot: 'M1.5 8h8M9.5 5l4.500 3-4.500 3zM2.500 5h3M2.500 11h3',
  spell: 'M8 1.500l1.600 4.900 4.900 1.600-4.900 1.600L8 14.500 6.400 9.600 1.500 8l4.900-1.600z',
  area: 'M2 12C4 5 8 2.5 14 2.5M5 13.5c1-4.5 4-7 9-7M9 14c.7-2 2.200-3.300 5-3.500',
  dot: 'M8 1.800C5 6 3.800 8 3.800 10a4.200 4.200 0 0 0 8.400 0C12.200 8 11 6 8 1.800z',
  guard: 'M8 1.800c2 1.300 3.900 1.700 5.600 1.700 0 5.200-2 8.600-5.600 10.700C4.400 12.100 2.400 8.700 2.400 3.500c1.700 0 3.600-.4 5.600-1.700z',
  power: 'M3 8.500 8 3.500l5 5M3 13l5-5 5 5',
  control: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 4.800V8l2.300 1.800',
  mark: 'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3zM8 1v4M8 11v4M1 8h4M11 8h4',
  life: 'M8 14 2.500 8.600A3.400 3.400 0 0 1 8 4.300a3.400 3.400 0 0 1 5.500 4.300z',
  summon: 'M8 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM3.500 13.500a4.500 4.500 0 0 1 9 0M1.500 13.500h13',
  shift: 'M3 6.500a5.300 5.300 0 0 1 9.700-1M13 2.500v3h-3M13 9.500a5.300 5.300 0 0 1-9.700 1M3 13.500v-3h3',
  empty: 'M8 3.500v9M3.500 8h9',
};

export const SkillIcon = ({ k }: { k: SkillIconKey | 'empty' }) => (
  <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden="true" class="icon">
    <path d={SKILL_PATHS[k]} fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);

export const ChevronIcon = ({ up }: { up?: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" class="icon">
    <path d={up ? 'M3 10.5 8 5.5l5 5' : 'M3 5.5 8 10.5l5-5'} fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
);
