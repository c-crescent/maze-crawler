import { useState } from 'preact/hooks';
import { BAG_SIZE, FLASK_SLOTS } from '../data/economy';
import { affix } from '../data/items';
import { FLASK, WEAPONS } from '../data/numbers';
import {
  attackPower, bagFull, discard, equip, equipFlask, equipProblem, move, statsFor, unequip, unequipFlask, withItem, type GameState, type Place,
} from '../rules/game';
import { affixText, baseOf, defencesOf, FLASK_NAMES, flaskValue, innateText, isFlask, slotsFor, type Equipment, type Flask, type GearSlot, type Item, type Loot } from '../rules/items';
import type { Stats } from '../rules/character';
import { Head, n, Sheet, SureButton } from './common';
import { Icon } from './icons';

export const SLOT_NAMES: Record<GearSlot, string> = { weapon: 'Weapon', offhand: 'Other hand', helmet: 'Helmet', body: 'Body', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring1: 'Ring 1', ring2: 'Ring 2' };
const SLOT_ICONS: Record<GearSlot, string> = { weapon: 'axe', offhand: 'shield', helmet: 'helmet', body: 'body', gloves: 'gloves', boots: 'boots', belt: 'belt', amulet: 'amulet', ring1: 'ring', ring2: 'ring' };

/** The numbers on your character sheet; items are compared through these. */
const SHEET: [string, (s: Stats) => number, 'n' | '%' | '1'][] = [
  ['Attack damage per 100 time', attackPower, '1'], ['Life', (s) => s.maxLife, 'n'], ['Mana', (s) => s.maxMana, 'n'], ['Ward', (s) => s.maxWard, 'n'],
  ['Armour', (s) => s.armour, 'n'], ['Evasion', (s) => s.evasion, 'n'], ['Block', (s) => s.block, '%'], ['Spell block', (s) => s.spellBlock, '%'],
  ['Accuracy', (s) => s.accuracy + s.weapons[0]!.accuracy, 'n'], ['Life per turn', (s) => s.lifeRegen + s.lifeRegenShare * s.maxLife, 'n'],
  ['Primal resistance', (s) => s.resist.primal, '%'], ['Devotion resistance', (s) => s.resist.devotion, '%'], ['Machina resistance', (s) => s.resist.machina, '%'], ['Umbra resistance', (s) => s.resist.umbra, '%'],
  ['Strength', (s) => s.strength, 'n'], ['Dexterity', (s) => s.dexterity, 'n'], ['Intelligence', (s) => s.intelligence, 'n'],
];
const show = (x: number, f: 'n' | '%' | '1') => (f === '%' ? `${Math.round(x * 100)}%` : f === '1' ? (Math.round(x * 10) / 10).toLocaleString('en') : n(x));

export function StatSheet({ g }: { g: GameState }) {
  const s = statsFor(g);
  return <dl>{SHEET.map(([label, get, f]) => <div class="row" key={label}><dt>{label}</dt><dd>{show(get(s), f)}</dd></div>)}</dl>;
}
function Changes({ g, worn }: { g: GameState; worn: Equipment }) {
  const a = statsFor(g);
  const b = statsFor(g, worn);
  const rows = SHEET.map(([label, get, f]) => ({ label, f, d: get(b) - get(a) })).filter((r) => Math.abs(r.d) >= (r.f === '%' ? 0.005 : r.f === '1' ? 0.05 : 0.5));
  if (!rows.length) return <p class="small">No change to your numbers.</p>;
  return <ul class="changes">{rows.map((r) => <li key={r.label} class={r.d > 0 ? 'up' : 'down'}>{r.d > 0 ? '+' : '−'}{show(Math.abs(r.d), r.f)} {r.label}</li>)}</ul>;
}

export const lootIcon = (x: Loot) => (isFlask(x) ? 'flask' : baseOf(x).icon);
export const lootName = (x: Loot) => (isFlask(x) ? FLASK_NAMES[x.flask] : x.name);
const flaskText = (f: Flask) => (f.flask === 'cleanse' ? 'Removes every burn, bleed, poison, chill, shock and dread.' : `Restores ${n(flaskValue(f))} ${f.flask}.`);

function ItemFacts({ item }: { item: Item }) {
  const b = baseOf(item);
  const d = defencesOf(item);
  const s = b.weapon;
  const needs = Object.entries(b.needs).map(([k, v]) => `${v} ${k[0]!.toUpperCase()}${k.slice(1)}`).join(', ');
  return (
    <>
      <p class="small">{item.rarity[0]!.toUpperCase() + item.rarity.slice(1)} · {b.name}{s ? ` · ${WEAPONS[s.type].name}, ${WEAPONS[s.type].hands === 1 ? 'one-handed' : 'two-handed'}` : ''} · item level {item.level}</p>
      {s && <p>{s.min}–{s.max} physical damage · speed {s.speed} · crit {Math.round(s.crit * 1000) / 10}%</p>}
      {b.defence && <p>{[['armour', d.armour], ['evasion', d.evasion], ['ward', d.ward]].filter(([, v]) => (v as number) > 0).map(([k, v]) => `${n(v as number)} ${k}`).join(' · ')}{b.block ? ` · ${b.block}% block` : ''}</p>}
      <p class="innate">{innateText(item)}</p>
      {item.affixes.length > 0 && <ul class="affixes">{item.affixes.map((a) => <li key={a.id}>{affixText(a, b)}<span class="small"> {affix(a.id).kind}, tier {a.tier + 1}</span></li>)}</ul>}
      {needs && <p class="small">Needs {needs}</p>}
    </>
  );
}

export function LootRow({ x, note, onClick }: { x: Loot; note?: string; onClick: () => void }) {
  return (
    <button class={`item ${isFlask(x) ? 'flask' : x.rarity}`} onClick={onClick}>
      <Icon name={lootIcon(x)} size={24} />
      <span><b>{lootName(x)}</b><span class="small">{note ?? (isFlask(x) ? flaskText(x) : `${baseOf(x).name} · item level ${x.level}`)}</span></span>
    </button>
  );
}

/** An item you don't wear: what it is, what would change, and what you can do with it. */
export function ItemSheet({ g, place, id, commit, onClose }: { g: GameState; place: Place; id: string; commit: () => void; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const x = (place === 'bag' ? g.bag : place === 'stash' ? g.stash : g.result?.loot ?? []).find((i) => i.id === id);
  if (!x) return null;
  const act = (f: () => string | null | void) => { const e = f(); if (e) setError(e); else { commit(); onClose(); } };
  return (
    <Sheet title={lootName(x)} onClose={onClose}>
      <h2 class={isFlask(x) ? '' : x.rarity}>{lootName(x)}</h2>
      {isFlask(x) ? <><p>{flaskText(x)}</p><p class="small">Item level {x.level} · {Math.floor(x.charges / FLASK.perUse)} of {FLASK.charges / FLASK.perUse} uses left</p></> : <ItemFacts item={x} />}
      {error && <p class="problems" role="alert">{error}</p>}
      {isFlask(x) ? (
        <div class="stack">
          {g.flasks.length < FLASK_SLOTS && <button class="primary" onClick={() => act(() => equipFlask(g, place, id, g.flasks.length))}>Carry this flask</button>}
          {g.flasks.map((f, i) => <button key={f.id} onClick={() => act(() => equipFlask(g, place, id, i))}>Swap with {FLASK_NAMES[f.flask]} ({f.flask === 'cleanse' ? `level ${f.level}` : n(flaskValue(f))})</button>)}
        </div>
      ) : slotsFor(x, g.worn).map((slot, i) => {
        const problem = equipProblem(g, x, slot);
        const { worn, off } = withItem(g.worn, x, slot);
        return (
          <div class="stack" key={slot}>
            <p class="small">{off.length ? `Replaces ${off.map((o) => o.name).join(' and ')}` : `${SLOT_NAMES[slot]} is empty`}</p>
            {!problem && <Changes g={g} worn={worn} />}
            <button class={i === 0 ? 'primary' : ''} disabled={!!problem} onClick={() => act(() => equip(g, place, id, slot))}>{problem ?? (slotsFor(x, g.worn).length > 1 ? `Equip as ${SLOT_NAMES[slot].toLowerCase()}` : 'Equip')}</button>
          </div>
        );
      })}
      <div class="stack">
        {place === 'loot' && <button disabled={bagFull(g)} onClick={() => act(() => move(g, 'loot', 'bag', id))}>{bagFull(g) ? 'Bag full' : 'Take'}</button>}
        {place === 'bag' && !g.delve && <button onClick={() => act(() => move(g, 'bag', 'stash', id))}>Put in the stash</button>}
        {place === 'stash' && <button disabled={bagFull(g)} onClick={() => act(() => move(g, 'stash', 'bag', id))}>Put in the bag</button>}
        {place !== 'loot' && <SureButton sure="Destroy it for good?" onClick={() => act(() => discard(g, place, id))}>Discard</SureButton>}
      </div>
    </Sheet>
  );
}

function WornSheet({ g, slot, commit, onClose }: { g: GameState; slot: GearSlot; commit: () => void; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const item = g.worn[slot];
  if (!item) return null;
  const without = { ...g.worn };
  delete without[slot];
  return (
    <Sheet title={item.name} onClose={onClose}>
      <h2 class={item.rarity}>{item.name}</h2>
      <ItemFacts item={item} />
      <p class="small">Taking it off:</p>
      <Changes g={g} worn={without} />
      {error && <p class="problems" role="alert">{error}</p>}
      <button class="wide" onClick={() => { const e = unequip(g, slot); if (e) setError(e); else { commit(); onClose(); } }}>Take off</button>
    </Sheet>
  );
}

export function BagList({ g, commit }: { g: GameState; commit: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <h2>Bag: {g.bag.length} of {BAG_SIZE}</h2>
      {g.delve && g.bag.length > 0 && <p class="small">The maze keeps your bag if you die.</p>}
      <div class="items">{g.bag.map((x) => <LootRow key={x.id} x={x} onClick={() => setOpen(x.id)} />)}</div>
      {!g.bag.length && <p class="small">Empty.</p>}
      {open && <ItemSheet g={g} place="bag" id={open} commit={commit} onClose={() => setOpen(null)} />}
    </>
  );
}

export function GearScreen({ g, commit, onBack }: { g: GameState; commit: () => void; onBack: () => void }) {
  const [worn, setWorn] = useState<GearSlot | null>(null);
  const [stashed, setStashed] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const slots = Object.keys(SLOT_NAMES) as GearSlot[];
  const s = statsFor(g);
  const kinds = ['all', ...new Set(g.stash.map((x) => (isFlask(x) ? 'flask' : baseOf(x).kind)))];
  const stash = g.stash.filter((x) => filter === 'all' || (isFlask(x) ? 'flask' : baseOf(x).kind) === filter);
  return (
    <main class="page">
      <Head title="Gear" onBack={onBack} />
      <h2>Worn</h2>
      <div class="items">
        {slots.map((slot) => {
          const item = g.worn[slot];
          if (!item) return <div key={slot} class="item empty"><Icon name={SLOT_ICONS[slot]} size={24} /><span class="small">{SLOT_NAMES[slot]}: empty</span></div>;
          const needs = Object.entries(baseOf(item).needs) as ['strength' | 'dexterity' | 'intelligence', number][];
          const off = needs.some(([k, v]) => s[k] < v);
          return <LootRow key={slot} x={item} note={off ? 'Inactive: you no longer meet its needs' : `${SLOT_NAMES[slot]} · item level ${item.level}`} onClick={() => setWorn(slot)} />;
        })}
      </div>
      <h2>Flasks: {g.flasks.length} of {FLASK_SLOTS}</h2>
      {error && <p class="problems" role="alert">{error}</p>}
      <div class="items">
        {g.flasks.map((f, i) => (
          <div key={f.id} class="item flask"><Icon name="flask" size={24} /><span><b>{FLASK_NAMES[f.flask]}</b><span class="small">{flaskText(f)} {Math.floor(f.charges / FLASK.perUse)} of 3 uses</span></span>
            <button onClick={() => { setError(unequipFlask(g, i)); commit(); }}>Take out</button></div>
        ))}
      </div>
      <BagList g={g} commit={commit} />
      {!g.delve && (
        <>
          <h2>Stash: {g.stash.length}</h2>
          {g.bag.length > 0 && <button onClick={() => { g.stash.push(...g.bag.splice(0)); commit(); }}>Put the whole bag in the stash</button>}
          {kinds.length > 2 && <label>Show<select value={filter} onChange={(e) => setFilter(e.currentTarget.value)}>{kinds.map((k) => <option key={k} value={k}>{k[0]!.toUpperCase() + k.slice(1)}</option>)}</select></label>}
          <div class="items">{stash.map((x) => <LootRow key={x.id} x={x} onClick={() => setStashed(x.id)} />)}</div>
        </>
      )}
      <h2>Your numbers</h2>
      <StatSheet g={g} />
      {worn && <WornSheet g={g} slot={worn} commit={commit} onClose={() => setWorn(null)} />}
      {stashed && <ItemSheet g={g} place="stash" id={stashed} commit={commit} onClose={() => setStashed(null)} />}
    </main>
  );
}
