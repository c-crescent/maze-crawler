import { useState } from 'preact/hooks';
import { BULK, UNIQUE_SALVAGE } from '../data/crafting';
import { UNIQUES } from '../data/uniques';
import { BAG_SIZE, FLASK_SLOTS } from '../data/economy';
import { FLASKS } from '../data/flasks';
import { WEAPONS } from '../data/numbers';
import {
  attackPower, bagFull, equip, equipFlask, equipProblem, move, statsFor, swapRings, unequip, unequipFlask, withItem, type GameState, type Place,
} from '../rules/game';
import { rollText } from '../rules/crafting';
import { flaskAffixLines, flaskText } from '../rules/flasks';
import { bulkOf, buyLoot, buyLootProblem, partWith, partWithAll, priceOfLoot, worthOf, type Way } from '../rules/merchant';
import { ScrollPreview, scrollFacts, scrollIcon, scrollLine } from './Skills';
import { nameOf, moveScroll, SCROLL_IDS, scrollLevel } from '../rules/scrolls';
import { baseOf, chargesPerUse, defencesOf, flaskName, flaskValue, GEAR_SLOTS, innateText, isFlask, isScroll, maxCharges, slotsFor, usesLeft, type Equipment, type Flask, type GearSlot, type Item, type Loot, type Thing } from '../rules/items';
import type { Stats } from '../rules/character';
import { Fit, Head, n, SureButton } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';

export const SLOT_NAMES: Record<GearSlot, string> = { weapon: 'Weapon', offhand: 'Other hand', helmet: 'Helmet', body: 'Body', gloves: 'Gloves', belt: 'Belt', boots: 'Boots', amulet: 'Amulet', ring1: 'Ring 1', ring2: 'Ring 2' };
const SLOT_ICONS: Record<GearSlot, string> = { weapon: 'axe', offhand: 'shield', helmet: 'helmet', body: 'body', gloves: 'gloves', boots: 'boots', belt: 'belt', amulet: 'amulet', ring1: 'ring', ring2: 'ring' };
export const KINDS: [string, string, string][] = [
  ['all', 'Gear and flasks', 'grid'], ['weapon', 'Weapons', 'sword'], ['helmet', 'Helmets', 'helmet'], ['body', 'Body armour', 'body'], ['gloves', 'Gloves', 'gloves'], ['boots', 'Boots', 'boots'],
  ['shield', 'Shields', 'shield'], ['belt', 'Belts', 'belt'], ['amulet', 'Amulets', 'amulet'], ['ring', 'Rings', 'ring'], ['flask', 'Flasks', 'flask'],
];

// ---------- Your numbers ----------
/** The numbers on your character sheet. */
const SHEET: [string, (s: Stats) => number, 'n' | '%' | '1'][] = [
  ['Attack damage per 100 time', attackPower, '1'], ['Life', (s) => s.maxLife, 'n'], ['Mana', (s) => s.maxMana, 'n'], ['Ward', (s) => s.maxWard, 'n'],
  ['Armour', (s) => s.armour, 'n'], ['Evasion', (s) => s.evasion, 'n'], ['Block', (s) => s.block, '%'], ['Spell block', (s) => s.spellBlock, '%'],
  ['Accuracy', (s) => s.accuracy + s.weapons[0]!.accuracy, 'n'], ['Life per turn', (s) => s.lifeRegen + s.lifeRegenShare * s.maxLife, 'n'],
  ['Primal resistance', (s) => s.resist.primal, '%'], ['Devotion resistance', (s) => s.resist.devotion, '%'], ['Machina resistance', (s) => s.resist.machina, '%'], ['Umbra resistance', (s) => s.resist.umbra, '%'],
  ['Strength', (s) => s.strength, 'n'], ['Dexterity', (s) => s.dexterity, 'n'], ['Intelligence', (s) => s.intelligence, 'n'],
];
/** Not on the sheet, but shown when an item changes them. */
const COMPARED: typeof SHEET = [
  ...SHEET, ['Spell damage', (s) => s.spellInc, '%'], ['Cast speed', (s) => s.castSpeedInc, '%'], ['Primal damage', (s) => s.typeInc.primal, '%'], ['Devotion damage', (s) => s.typeInc.devotion, '%'],
  ['Machina damage', (s) => s.typeInc.machina, '%'], ['Umbra damage', (s) => s.typeInc.umbra, '%'],
  ['Mana regeneration', (s) => s.manaRegenInc, '%'], ['Spell crit chance', (s) => s.spellCritInc, '%'], ['Burn chance', (s) => s.burnChance, '%'], ['Chill chance', (s) => s.chillChance, '%'], ['Shock chance', (s) => s.shockChance, '%'],
  ['Damage over time', (s) => s.dotMulti, '%'], ['Burning damage', (s) => s.burnMulti, '%'], ['Bleeding damage', (s) => s.bleedMulti, '%'],
];
const show = (x: number, f: 'n' | '%' | '1') => (x < 0 ? '−' : '') + (f === '%' ? `${Math.round(Math.abs(x) * 100)}%` : f === '1' ? (Math.round(Math.abs(x) * 10) / 10).toLocaleString('en') : n(Math.abs(x)));

export function StatSheet({ g }: { g: GameState }) {
  const s = statsFor(g);
  return <dl class="numbers-list">{SHEET.map(([label, get, f]) => <div class="row" key={label}><dt>{label}</dt><dd>{show(get(s), f)}</dd></div>)}</dl>;
}
function Changes({ g, worn }: { g: GameState; worn: Equipment }) {
  const a = statsFor(g);
  const b = statsFor(g, worn);
  const rows = COMPARED.map(([label, get, f]) => ({ label, f, d: get(b) - get(a) })).filter((r) => Math.abs(r.d) >= (r.f === '%' ? 0.005 : r.f === '1' ? 0.05 : 0.5));
  if (!rows.length) return <p class="small">No change to your numbers.</p>;
  return <ul class="changes">{rows.map((r) => <li key={r.label} class={r.d > 0 ? 'up' : 'down'}>{r.d > 0 ? '+' : '−'}{show(Math.abs(r.d), r.f)} {/resistance|Primal|Devotion|Machina|Umbra|Strength|Dexterity|Intelligence/.test(r.label) ? r.label : r.label.toLowerCase()}</li>)}</ul>;
}

// ---------- What an item says ----------
export const lootIcon = (x: Thing) => (isScroll(x) ? scrollIcon(x) : isFlask(x) ? FLASKS[x.flask].icon : baseOf(x).icon);
export const lootName = (x: Thing) => (isScroll(x) ? nameOf(x.scroll) : isFlask(x) ? flaskName(x) : x.name);
/** The colour of an item's name. */
export const nameTone = (x: Thing) => (isScroll(x) ? (x.over ? 'gold' : 'name-scroll') : `name-${x.rarity}`);
export const lootTone = (x: Thing) => (isScroll(x) ? `scroll ${x.over ? 'over' : ''}` : isFlask(x) ? `${x.rarity} ${FLASKS[x.flask].group === 'utility' ? 'cleanse' : x.flask}` : x.rarity);
const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export function kindLine(x: Thing): string {
  if (isScroll(x)) return scrollLine(x);
  if (isFlask(x)) return `Item level ${x.level}, ${usesLeft(x)} of ${Math.floor(maxCharges(x) / chargesPerUse(x))} uses left`;
  const w = baseOf(x).weapon;
  return `${capital(x.rarity)}. ${baseOf(x).name}${w ? `, ${WEAPONS[w.type].hands === 1 ? 'one-handed' : 'two-handed'} ${WEAPONS[w.type].name.toLowerCase()}` : ''}, level ${x.level}`;
}
export const kindOf = (x: Thing) => (isScroll(x) ? 'scroll' : isFlask(x) ? 'flask' : baseOf(x).kind);
/** Everything an item does, one line each. */
const factLines = (x: Thing): string[] => isScroll(x) ? scrollFacts(x) : [...(x.unique ? [UNIQUES[x.unique].effect] : []), ...baseLines(x), ...(isFlask(x) ? flaskAffixLines(x) : x.affixes.map((a) => rollText(x, a)))];
/** What the base gives, before affixes. */
export function baseLines(x: Loot): string[] {
  if (isFlask(x)) return [flaskText(x)];
  const b = baseOf(x);
  const d = defencesOf(x);
  const s = b.weapon;
  const def = [[d.armour, 'armour'], [d.evasion, 'evasion'], [d.ward, 'ward']].filter(([v]) => (v as number) > 0).map(([v, k]) => `${n(v as number)} ${k}`);
  if (b.block) def.push(`${b.block}% block`);
  return [
    ...(s ? [`${s.min}–${s.max} physical damage`, `Speed ${s.speed}, crit ${Math.round(s.crit * 1000) / 10}%`] : []), ...(def.length ? [def.join(', ')] : []),
    innateText(x),
  ].filter(Boolean);
}
const needsOf = (x: Item) => Object.entries(baseOf(x).needs).map(([k, v]) => `${v} ${capital(k)}`).join(', ');
function inactive(g: GameState, x: Item): boolean {
  const s = statsFor(g);
  return (Object.entries(baseOf(x).needs) as ['strength' | 'dexterity' | 'intelligence', number][]).some(([k, v]) => s[k] < v);
}

// ---------- Picking, previewing and moving items ----------
type Spot = { x: Thing; at: Place | 'stock' } | { x: Item; at: 'worn'; slot: GearSlot } | { x: Flask; at: 'flask'; index: number };
type Target = { to: 'slot'; slot: GearSlot } | { to: 'flask'; index: number } | { to: 'bag' | 'stash' };

function locate(g: GameState, id: string | null): Spot | null {
  if (!id) return null;
  for (const slot of GEAR_SLOTS) if (g.worn[slot]?.id === id) return { x: g.worn[slot], at: 'worn', slot };
  const index = g.flasks.findIndex((f) => f.id === id);
  if (index >= 0) return { x: g.flasks[index]!, at: 'flask', index };
  for (const [at, list] of [['bag', g.bag], ['stash', g.stash], ['loot', g.result?.loot ?? []], ['stock', g.stock ?? []]] as const) {
    const x = list.find((i) => i.id === id);
    if (x) return { x, at };
  }
  return null;
}
function canDrop(g: GameState, s: Spot, t: Target): boolean {
  if (s.at === 'stock') return false;
  if (t.to === 'slot') {
    if (isScroll(s.x) || isFlask(s.x) || s.at === 'flask') return false;
    if (s.at === 'worn') return s.slot !== t.slot && s.slot.startsWith('ring') && t.slot.startsWith('ring');
    return slotsFor(s.x, g.worn).includes(t.slot);
  }
  if (t.to === 'flask') return isFlask(s.x) && s.at !== 'flask';
  return s.at !== t.to && !(t.to === 'stash' && g.delve);
}
/** Puts an item where you dropped it. Returns why not, or null. */
function place(g: GameState, s: Spot, t: Target): string | null {
  const id = s.x.id;
  if (s.at === 'stock') return 'You haven’t bought it';
  if (t.to === 'slot') {
    if (s.at === 'worn') { swapRings(g); return null; }
    return s.at === 'flask' ? 'That doesn’t go there' : equip(g, s.at, id, t.slot);
  }
  if (t.to === 'flask') return s.at === 'worn' || s.at === 'flask' ? 'That doesn’t go there' : equipFlask(g, s.at, id, t.index);
  if (s.at !== 'worn' && s.at !== 'flask') return move(g, s.at, t.to, id);
  if (t.to === 'bag' && bagFull(g)) return 'Your bag is full';
  // Taking something off puts it in the stash at the entrance, and in the bag in the maze.
  const error = s.at === 'worn' ? unequip(g, s.slot) : unequipFlask(g, s.index);
  return error ?? (t.to === 'bag' && !g.delve ? move(g, 'stash', 'bag', id) : null);
}

/** What you're looking at: hovering previews an item, picking it keeps it there. */
export function useGear(g: GameState, commit: () => void, first: string | null) {
  const [pin, setPin] = useState(first);
  const [over, setOver] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null);
  const act = (f: () => string | null | void, text: string) => {
    const error = f();
    setOver(null);
    setSaid(error ? { text: `${error}.`, bad: true } : { text });
    if (!error) commit();
  };
  const dragged = locate(g, drag);
  return {
    g, pin, said, act, spot: locate(g, over) ?? locate(g, pin),
    pick: (id: string) => { setPin(id); setOver(null); setSaid(null); },
    hover: (id: string) => setOver(id),
    leave: (id: string) => setOver((o) => (o === id ? null : o)),
    lift: (id: string | null) => { setDrag(id); if (id) { setPin(id); setOver(null); setSaid(null); } },
    /** Double-click: equip it, or take it off. */
    quick: (id: string) => {
      const s = locate(g, id);
      if (!s || s.at === 'stock') return;
      if (s.at === 'worn' || s.at === 'flask') act(() => place(g, s, { to: g.delve ? 'bag' : 'stash' }), `${lootName(s.x)} is off.`);
      else if (isScroll(s.x)) act(() => moveScroll(g, id, { at: 'spare' }), `${lootName(s.x)} is in a spare place, and gains XP there.`);
      else if (isFlask(s.x)) act(() => equipFlask(g, s.at as Place, id, g.flasks.length), 'You carry this flask.');
      else act(() => equip(g, s.at as Place, id, slotsFor(s.x as Item, g.worn)[0]!), `${lootName(s.x)} is on.`);
    },
    /** Makes an element accept a dragged item. */
    target: (t: Target) => {
      const ok = !!dragged && canDrop(g, dragged, t);
      return {
        'data-drop': ok ? 'yes' : undefined,
        onDragOver: (e: DragEvent) => { if (ok) e.preventDefault(); },
        onDrop: (e: DragEvent) => {
          e.preventDefault();
          if (!ok) return;
          act(() => place(g, dragged, t), `${lootName(dragged.x)} is ${t.to === 'slot' ? 'on' : t.to === 'flask' ? 'on your belt' : `in the ${t.to}`}.`);
          setDrag(null);
        },
      };
    },
  };
}
type Gear = ReturnType<typeof useGear>;

/** What every item button does: hover or keyboard focus previews, a click keeps, a double-click equips, dragging moves. */
function handlers(gear: Gear, x: Thing) {
  return {
    'aria-pressed': gear.pin === x.id, draggable: true,
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse') gear.hover(x.id); }, onPointerLeave: () => gear.leave(x.id),
    onFocus: () => gear.hover(x.id), onBlur: () => gear.leave(x.id),
    onClick: () => gear.pick(x.id), onDblClick: () => gear.quick(x.id),
    onDragStart: (e: DragEvent) => { e.dataTransfer?.setData('text/plain', lootName(x)); gear.lift(x.id); }, onDragEnd: () => gear.lift(null),
  };
}
type CellLook = { x: Thing; slot?: string; dim?: boolean; off?: boolean; poor?: boolean };
function Cell({ gear, ...look }: CellLook & { gear: Gear }) {
  return <ItemButton {...look} {...handlers(gear, look.x)} />;
}
/** An item as a square: its icon, and under it a slot, a place or a price. */
export function ItemButton({ x, slot, dim, off, poor, ...rest }: CellLook & Record<string, unknown>) {
  return (
    <button class={`cell ${lootTone(x)} ${dim ? 'dim' : ''} ${off ? 'off' : ''}`} aria-label={`${slot ? `${slot}: ` : ''}${lootName(x)}${isScroll(x) ? `, level ${scrollLevel(x)}${x.corrupted ? ', corrupted' : ''}` : ''}${off ? ', inactive' : ''}`} {...rest}>
      <Icon name={lootIcon(x)} size={30} />
      {slot && <span class={`slot-name ${poor ? 'problems' : ''}`}>{slot}</span>}
      {isFlask(x) && !slot && <span class="uses">{usesLeft(x)}</span>}{isScroll(x) && <span class="uses">{scrollLevel(x)}</span>}{isScroll(x) && x.corrupted && <Mark />}
      <RarityMark x={x} />
    </button>
  );
}
/** Marks a Rare item, so rarity doesn't rest on colour alone. */
const Leaf = () => <svg class="leaf" width="13" height="13" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11 Q1 1 11 1 Q11 11 1 11 Z" fill="currentColor" /></svg>;

/** Marks a Unique. */
const Star = () => <svg class="leaf star" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 L15 9 L23 12 L15 15 L12 23 L9 15 L1 12 L9 9 Z" fill="currentColor" /></svg>;

/** Marks a corrupted scroll. */
const Mark = () => <svg class="leaf mark" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0 L11 6 L6 12 L1 6 Z" fill="currentColor" /></svg>;
const RarityMark = ({ x }: { x: Thing }) => (isScroll(x) ? null : <>{!isFlask(x) && x.rarity === 'rare' && <Leaf />}{x.unique && <Star />}</>);

export function Grid({ gear, items, fill = 0, dim, priced }: { gear: Gear; items: Thing[]; fill?: number; dim?: (x: Thing) => boolean; priced?: boolean }) {
  return (
    <div class="grid">
      {items.map((x) => <Cell key={x.id} gear={gear} x={x} dim={dim?.(x)} {...(priced && !isScroll(x) ? { slot: `${n(priceOfLoot(x))}`, poor: !!buyLootProblem(gear.g, x) } : {})} />)}
      {Array.from({ length: Math.max(0, fill - items.length) }, (_, i) => <i key={i} class="cell-empty" />)}
    </div>
  );
}
export function Bag({ gear, dim }: { gear: Gear; dim?: (x: Thing) => boolean }) {
  const { g } = gear;
  const hot = useHot();
  return (
    <section class="bag" {...gear.target({ to: 'bag' })}>
      <header class="line"><h2>Bag</h2>
        {!g.delve && g.bag.length > 0 && <button class="link" {...hot('all')} onClick={() => gear.act(() => { g.stash.push(...g.bag.splice(0)); }, 'Your bag is in the stash.')}>Put it all in the stash<Kbd id="all" /></button>}
        <span>{g.bag.length} of {BAG_SIZE}</span></header>
      <Grid gear={gear} items={g.bag} fill={BAG_SIZE} dim={dim} />
      <Bulk gear={gear} place="bag" />
      {g.delve && g.bag.length > 0 && <p class="small">The maze keeps your bag if you die.</p>}
    </section>
  );
}

const GIVES: Record<Way, { verb: string; done: string; money: string }> = { sell: { verb: 'Sell', done: 'sold', money: 'Gold' }, salvage: { verb: 'Salvage', done: 'salvaged', money: 'Scraps' } };
/** What parting with one item gives, in words. */
const givesFor = (x: Loot, way: Way) => (way === 'salvage' && x.unique ? `${UNIQUE_SALVAGE} boss material` : `${n(worthOf(x))} ${GIVES[way].money}`);
/** One button for every Common, one for every Magic piece of gear in the bag or the stash. Each asks once. */
export function Bulk({ gear, place }: { gear: Gear; place: 'bag' | 'stash' }) {
  const { g } = gear;
  const [asked, setAsked] = useState<(typeof BULK)[number] | null>(null);
  const counts = BULK.map((rarity) => ({ rarity, items: bulkOf(g, place, rarity) })).filter((c) => c.items.length);
  const now = counts.find((c) => c.rarity === asked);
  if (!counts.length) return null;
  if (!now) return <div class="bulk"><p>{g.delve ? 'Salvage' : 'Sell or salvage'} all</p>{counts.map(({ rarity, items }) => <button key={rarity} class="small-button" onClick={() => setAsked(rarity)}>{items.length} {capital(rarity)}</button>)}</div>;
  const total = now.items.reduce((a, x) => a + worthOf(x), 0);
  const what = `${now.items.length} ${capital(now.rarity)} item${now.items.length === 1 ? '' : 's'}`;
  return (
    <div class="bulk asking" role="group" aria-label={`${what} in the ${place}`}><p>{what} in the {place}, gone for good?</p>
      {(g.delve ? ['salvage'] as const : ['sell', 'salvage'] as const).map((way) => (
        <button key={way} class="small-button" onClick={() => { setAsked(null); gear.act(() => partWithAll(g, place, now.rarity, way), `${what} ${GIVES[way].done} for ${n(total)} ${GIVES[way].money}.`); }}>{GIVES[way].verb} for {n(total)} {GIVES[way].money}</button>
      ))}
      <button class="small-button" onClick={() => setAsked(null)}>Keep</button>
    </div>
  );
}

/** The item you're looking at, what it would change, and what you can do with it. */
/** `look`: only what the item is, with no buttons to move or sell it. */
export function Preview({ gear, look }: { gear: Gear; look?: boolean }) {
  const { g, spot, said, act } = gear;
  const hot = useHot();
  const note = said && <p class={`said ${said.bad ? 'problems' : ''}`} role="status">{said.text}</p>;
  if (!spot) return <div class="preview-col none"><section class="preview empty"><p>Pick an item to see it here.</p>{note}</section></div>;
  const { at } = spot;
  if (isScroll(spot.x)) return <div class="preview-col"><ScrollPreview g={g} s={spot.x} at={at as Place} look={look} note={note} act={act} /><p class="hint">Hover to preview. Click to keep it here.{look ? '' : ' Double-click to keep it as a spare.'}</p></div>;
  const x = spot.x as Loot;
  const name = lootName(x);
  const gone = () => place(g, spot, { to: g.delve ? 'bag' : 'stash' });
  const stocked = at === 'stock';
  const slots = !isFlask(x) && at !== 'worn' && at !== 'flask' ? slotsFor(x, g.worn).map((slot) => ({ slot, problem: equipProblem(g, x, slot), ...withItem(g.worn, x, slot) })) : [];
  const rivals = [...new Set(slots.flatMap((s) => s.off))];
  const without = { ...g.worn };
  if (spot.at === 'worn') delete without[spot.slot];
  return (
    <div class="preview-col">
      <section class={`preview ${lootTone(x)}`} aria-label={name} key={x.id}>
        <header><Icon name={lootIcon(x)} size={56} /><div><h2 class={nameTone(x)}>{name}</h2><p>{kindLine(x)}</p></div></header>
        <div class="preview-body">
          <div class="facts">
            {x.unique && <p class="effect">{UNIQUES[x.unique].effect}</p>}
            <ul>{factLines(x).slice(x.unique ? 1 : 0).map((t, i) => <li key={i}>{t}</li>)}{x.fixed && <li class="small">Can’t be crafted</li>}</ul>
            {!isFlask(x) && needsOf(x) && <p class="small">Needs {needsOf(x)}</p>}
          </div>
          <div class="versus">
            {slots.map(({ slot, problem, worn, off }) => (
              <div key={slot}><p>{off.length ? <>Instead of {off.map((o, i) => <>{i > 0 && ' and '}<b class={nameTone(o)}>{o.name}</b></>)}</> : `${SLOT_NAMES[slot]} is empty`}</p>
                {problem ? <p class="problems">{problem}.</p> : <Changes g={g} worn={worn} />}</div>
            ))}
            {spot.at === 'worn' && <div>{inactive(g, x as Item) && <p class="problems">Inactive: you no longer meet its needs.</p>}<p>If you take it off</p><Changes g={g} worn={without} /></div>}
            {spot.at === 'flask' && <p>You carry this flask.</p>}
            {isFlask(x) && at !== 'flask' && at !== 'worn' && at !== 'stock' && g.flasks.length > 0 && (
              <div class="swaps"><p>Swap it with</p>{g.flasks.map((f, i) => <button key={f.id} class="small-button" onClick={() => act(() => equipFlask(g, at, x.id, i), 'Swapped.')}>{flaskName(f)}, {flaskValue(f) === 0 ? `level ${f.level}` : n(flaskValue(f))}</button>)}</div>
            )}
          </div>
        </div>
        {note}
        {!look && <footer>
          {at !== 'worn' && at !== 'flask' && at !== 'stock' && slots.map(({ slot, problem }, i) => (
            <button key={slot} class="primary" {...hot(i ? 'equip2' : 'equip')} disabled={!!problem} onClick={() => act(() => equip(g, at, x.id, slot), `${name} is on.`)}>{slots.length > 1 ? <><span class="long">Equip as </span>{SLOT_NAMES[slot].toLowerCase()}</> : 'Equip'}<Kbd id={i ? 'equip2' : 'equip'} /></button>
          ))}
          {isFlask(x) && at !== 'worn' && at !== 'flask' && at !== 'stock' && g.flasks.length < FLASK_SLOTS && <button class="primary" {...hot('equip')} onClick={() => act(() => equipFlask(g, at, x.id, g.flasks.length), 'You carry this flask.')}>Carry this flask<Kbd id="equip" /></button>}
          {(at === 'worn' || at === 'flask') && <button {...hot('equip')} onClick={() => act(gone, `${name} is in the ${g.delve ? 'bag' : 'stash'}.`)}>{at === 'worn' ? 'Take off' : 'Put away'}<Kbd id="equip" /></button>}
          {at === 'stock' && <button class={`primary ${buyLootProblem(g, x) ? 'poor' : ''}`} {...hot('equip')} disabled={!!buyLootProblem(g, x)} onClick={() => act(() => buyLoot(g, x.id), `${name} is yours.`)}>Buy for {n(priceOfLoot(x))} Gold<Kbd id="equip" /></button>}
          {at === 'loot' && <button {...hot('move')} disabled={bagFull(g)} onClick={() => act(() => move(g, 'loot', 'bag', x.id), `${name} is in the bag.`)}><Fit now={bagFull(g) ? 1 : 0} all={['Take', 'Bag full']} /><Kbd id="move" /></button>}
          {at === 'bag' && !g.delve && <button {...hot('move')} onClick={() => act(() => move(g, 'bag', 'stash', x.id), `${name} is in the stash.`)}>Put in the stash<Kbd id="move" /></button>}
          {at === 'stash' && <button {...hot('move')} disabled={bagFull(g)} onClick={() => act(() => move(g, 'stash', 'bag', x.id), `${name} is in the bag.`)}><Fit now={bagFull(g) ? 1 : 0} all={['Put in the bag', 'Bag full']} /><Kbd id="move" /></button>}
          {(at === 'bag' || at === 'stash' || at === 'loot') && (g.delve ? ['salvage'] as const : ['sell', 'salvage'] as const).map((way) => (
            <SureButton key={way} class="part" hotkey={way} sure={`${GIVES[way].verb} it for good?`} onClick={() => act(() => partWith(g, at, x.id, way), `${name} is ${GIVES[way].done} for ${givesFor(x, way)}.`)}>{GIVES[way].verb}: {givesFor(x, way)}</SureButton>
          ))}
        </footer>}
      </section>
      {rivals.map((r) => <section key={r.id} class="rival"><p class="small">Worn now</p><h3 class={nameTone(r)}>{r.name}</h3><p>{factLines(r).join('; ')}</p></section>)}
      <p class="hint">Hover to preview. Click to keep it here.{stocked || look ? '' : ' Double-click to equip, or drag it.'}</p>
    </div>
  );
}

export function LootRow({ gear, x }: { gear: Gear; x: Thing }) {
  return (
    <button class={`item ${lootTone(x)}`} {...handlers(gear, x)}>
      <Icon name={lootIcon(x)} size={40} /><span><b class={nameTone(x)}>{lootName(x)}</b><span>{isFlask(x) ? flaskText(x) : kindLine(x)}</span></span><RarityMark x={x} />
    </button>
  );
}

/** What you wear, and your flasks. */
export function Doll({ gear, dim }: { gear: Gear; dim?: (x: Thing) => boolean }) {
  const { g } = gear;
  return (
    <>
      <section class="worn"><h2>Worn</h2>
        <div class="doll">{(Object.keys(SLOT_NAMES) as GearSlot[]).map((slot) => {
          const x = g.worn[slot];
          return <div key={slot} class={`at-${slot}`} {...gear.target({ to: 'slot', slot })}>{x ? <Cell gear={gear} x={x} slot={SLOT_NAMES[slot]} dim={dim?.(x)} off={inactive(g, x)} /> : <div class="slot-empty" role="img" aria-label={`${SLOT_NAMES[slot]}: empty`}><Icon name={SLOT_ICONS[slot]} size={30} /><span class="slot-name">{SLOT_NAMES[slot]}</span></div>}</div>;
        })}</div></section>
      <section class="belt-flasks" aria-label="Flasks">{Array.from({ length: FLASK_SLOTS }, (_, i) => {
        const f = g.flasks[i];
        return <div key={i} {...gear.target({ to: 'flask', index: i })}>{f ? <Cell gear={gear} x={f} dim={dim?.(f)} /> : <div class="slot-empty" role="img" aria-label="Empty flask slot"><Icon name="flask" size={24} /></div>}</div>;
      })}</section>
    </>
  );
}

export function GearScreen({ g, commit, onBack }: { g: GameState; commit: () => void; onBack: () => void }) {
  const gear = useGear(g, commit, (g.bag[0] ?? g.worn.weapon ?? g.stash[0])?.id ?? null);
  const [side, setSide] = useState<'bag' | 'stash'>('bag');
  const [kind, setKind] = useState('all');
  const [find, setFind] = useState('');
  const q = find.trim().toLowerCase();
  const dim = (x: Thing) => !!q && !`${lootName(x)} ${kindLine(x)} ${factLines(x).join(' ')}`.toLowerCase().includes(q);
  // Scrolls have their own tab and don't count toward the rest.
  const gearOnly = g.stash.filter((x) => !isScroll(x));
  const scrolls = g.stash.filter(isScroll).sort((a, b) => SCROLL_IDS.indexOf(a.scroll) - SCROLL_IDS.indexOf(b.scroll) || scrollLevel(b) - scrollLevel(a));
  const stash: Thing[] = kind === 'scroll' ? scrolls : gearOnly.filter((x) => kind === 'all' || kindOf(x) === kind);
  return (
    <main class={`page gear ${g.delve ? 'delving' : `show-${side}`}`}>
      <Head title="Gear" opener="gear" onBack={onBack}><b class="pill">{n(g.delve?.gold ?? g.gold)} Gold</b></Head>
      <div class="gear-cols">
        {g.delve ? <section class="tray numbers"><h2>Your numbers</h2><StatSheet g={g} /><p class="small">Your stash is at the entrance.</p></section> : (
          <section class="tray stash" {...gear.target({ to: 'stash' })}>
            <header class="line"><h2>Stash</h2><span>{gearOnly.length} item{gearOnly.length === 1 ? '' : 's'}, {scrolls.length} scroll{scrolls.length === 1 ? '' : 's'}</span></header>
            <p class="small">“Everything you left is here. I only tried on the hat.”</p>
            <input class="find" type="search" aria-label="Search your items" placeholder="Search names and effects" value={find} onInput={(e) => setFind(e.currentTarget.value)} />
            <div class="kinds" role="group" aria-label="Show">{[...KINDS, ['scroll', 'Scrolls', 'scroll'] as const].map(([k, name, icon]) => <button key={k} aria-label={name} title={name} aria-pressed={kind === k} onClick={() => setKind(k)}><Icon name={icon} size={20} /></button>)}</div>
            <div class="scroll"><Grid gear={gear} items={stash} fill={48} dim={dim} /></div>
            {kind !== 'scroll' && <Bulk gear={gear} place="stash" />}
          </section>
        )}
        <Preview gear={gear} />
        <div class="tray inventory">
          <Doll gear={gear} dim={dim} />
          <Bag gear={gear} dim={dim} />
        </div>
        {!g.delve && <div class="switch" role="group" aria-label="Show">
          <button aria-pressed={side === 'bag'} onClick={() => setSide('bag')}>Bag {g.bag.length} of {BAG_SIZE}</button><button aria-pressed={side === 'stash'} onClick={() => setSide('stash')}>Stash {gearOnly.length}</button></div>}
        {!g.delve && <section class="numbers phone-only"><h2>Your numbers</h2><StatSheet g={g} /></section>}
      </div>
    </main>
  );
}
