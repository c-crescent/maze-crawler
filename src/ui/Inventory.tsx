/** The inventory: what you wear or the skills you use, your bag and your stash (docs/gdd/0.4/skill-inventory.md). */
import { useState } from 'preact/hooks';
import { supportSlots } from '../data/builds';
import { BAG_SIZE, SPARE_PLACES } from '../data/economy';
import { CHARACTER } from '../data/numbers';
import type { GameState } from '../rules/game';
import { isScroll, type Scroll, type Thing } from '../rules/items';
import { nameOf, SCROLL_IDS, scrollLevel, type Spot } from '../rules/scrolls';
import { Head, n } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { Bag, Bulk, Cell, Doll, factLines, Grid, kindLine, kindOf, KINDS, lootName, Preview, StatSheet, useGear, type Gear } from './Items';
import { idle, scrollWords } from './Skills';

export type Side = 'gear' | 'skills';
type Dim = (x: Thing) => boolean;

const sameSpot = (a: Spot | null, b: Spot) => !!a && a.at === b.at && ('place' in a ? a.place : -1) === ('place' in b ? b.place : -1);
/** The most support slots a place ever gets. */
const slotsEver = (place: number) => supportSlots(CHARACTER.maxLevel, place);

/** Your three skills with their supports, and the spare places. */
function SkillPlaces({ gear, dim }: { gear: Gear; dim: Dim }) {
  const { g, aim } = gear;
  /** A place with a scroll in it. Clicking picks both: other scrolls that fit stay bright. */
  const full = (x: Scroll, where: Spot, aimed: Spot | undefined, label: string) => (
    <div {...gear.target({ to: 'used', where: aimed ?? where })}><Cell gear={gear} x={x} aim={aimed} slot={label} dim={dim(x)} off={!!idle(g, x, where)} /></div>
  );
  const empty = (where: Spot, label: string, picked: boolean) => (
    <div {...gear.target({ to: 'used', where })}><button class="slot-empty" aria-pressed={picked} aria-label={`${label}: empty`} onClick={() => gear.aimAt(picked ? null : where)}><Icon name="plus" size={20} /></button></div>
  );
  return (
    <section class="skill-places" aria-label="Skills">
      {g.skills.map((p, place) => {
        const open = supportSlots(g.level, place);
        const slots = Math.max(slotsEver(place), p.supports.length);
        const at: Spot = { at: 'skill', place };
        return (
          <div key={place} class="skill-row" role="group" aria-label={`Place ${place + 1}`}>
            <p class="line"><b>{p.skill ? nameOf(p.skill.scroll) : `Place ${place + 1}`}</b><span class="small">{p.skill ? `Place ${place + 1}, ${Math.min(p.supports.length, open)} of ${open} supports` : 'Empty'}</span></p>
            <div class="six">
              <div class="main">{p.skill ? full(p.skill, at, at, `Place ${place + 1}`) : empty(at, `Place ${place + 1}`, sameSpot(aim, at))}</div>
              {Array.from({ length: slots }, (_, i) => {
                const x = p.supports[i];
                const label = `Place ${place + 1}, support ${i + 1}`;
                if (x) return <div key={x.id}>{full(x, { at: 'support', place }, { at: 'support', place, instead: x.id }, label)}</div>;
                if (i >= open) return <div key={i}><div class="slot-empty locked" role="img" aria-label={`${label}: opens at level ${CHARACTER.supportSlotLevels[i]}`}>Lv {CHARACTER.supportSlotLevels[i]}</div></div>;
                if (!p.skill) return <div key={i}><div class="slot-empty" role="img" aria-label={`${label}: needs a skill first`} /></div>;
                const where: Spot = { at: 'support', place };
                return <div key={i}>{empty(where, label, i === p.supports.length && sameSpot(aim, where) && !(aim as { instead?: string }).instead)}</div>;
              })}
            </div>
          </div>
        );
      })}
      <div class="skill-row" role="group" aria-label="Spare places">
        <p class="line"><b>Spare places</b><span class="small">Gain XP, safe if you die</span></p>
        <div class="six">{Array.from({ length: SPARE_PLACES }, (_, i) => {
          const x = g.spare[i];
          return <div key={x?.id ?? i}>{x ? full(x, { at: 'spare' }, undefined, `Spare ${i + 1}`) : empty({ at: 'spare' }, `Spare ${i + 1}`, i === g.spare.length && sameSpot(aim, { at: 'spare' }))}</div>;
        })}</div>
      </div>
    </section>
  );
}

export function InventoryScreen({ g, commit, onBack, first }: { g: GameState; commit: () => void; onBack: () => void; first: Side }) {
  const [side, setSide] = useState<Side>(first);
  const mine = g.skills.flatMap((p) => [...(p.skill ? [p.skill] : []), ...p.supports]);
  const gear = useGear(g, commit, (first === 'skills' ? mine[0] ?? g.stash.find(isScroll) : g.bag[0] ?? g.worn.weapon ?? g.stash[0])?.id ?? null);
  const [store, setStore] = useState<'bag' | 'stash'>(first === 'skills' ? 'stash' : 'bag');
  const [kind, setKind] = useState(first === 'skills' ? 'scroll' : 'all');
  const [find, setFind] = useState('');
  const hot = useHot();
  const show = (to: Side) => {
    if (to === side) return;
    setSide(to);
    setKind(to === 'skills' ? 'scroll' : 'all');
    setStore(to === 'skills' ? 'stash' : 'bag');
    gear.aimAt(null, (to === 'skills' ? mine[0] ?? g.stash.find(isScroll) : g.worn.weapon ?? g.bag[0])?.id ?? null);
  };
  const q = find.trim().toLowerCase();
  const missed: Dim = (x) => !!q && !`${lootName(x)} ${kindLine(x)} ${isScroll(x) ? scrollWords(x) : ''} ${factLines(x).join(' ')}`.toLowerCase().includes(q);
  const dim: Dim = (x) => missed(x) || (!!gear.aim && !gear.fits(x));
  // Scrolls have their own tab and don't count toward the rest.
  const gearOnly = g.stash.filter((x) => !isScroll(x));
  const scrolls = g.stash.filter(isScroll).sort((a, b) => SCROLL_IDS.indexOf(a.scroll) - SCROLL_IDS.indexOf(b.scroll) || scrollLevel(b) - scrollLevel(a));
  const stash: Thing[] = kind === 'scroll' ? scrolls : gearOnly.filter((x) => kind === 'all' || kindOf(x) === kind);
  const none = !mine.length && ![...g.spare, ...g.bag, ...g.stash].some(isScroll);
  return (
    <main class={`page gear on-${side} ${g.delve ? 'delving' : `show-${store}`}`}>
      <Head title="Inventory" opener={side} onBack={onBack}><b class="pill">{n(g.delve?.gold ?? g.gold)} Gold</b></Head>
      <div class="gear-cols">
        {g.delve ? <section class="tray numbers"><h2>Your numbers</h2><StatSheet g={g} /><p class="small">Your stash is at the entrance.</p></section> : (
          <section class="tray stash" {...gear.target({ to: 'stash' })}>
            <header class="line"><h2>Stash</h2><span>{gearOnly.length} item{gearOnly.length === 1 ? '' : 's'}, {scrolls.length} scroll{scrolls.length === 1 ? '' : 's'}</span></header>
            <p class="small">“Everything you left is here. I only tried on the hat.”</p>
            <input class="find" type="search" aria-label="Search your items" placeholder="Search names and effects" value={find} onInput={(e) => setFind(e.currentTarget.value)} />
            <div class="kinds" role="group" aria-label="Show">{[...KINDS, ['scroll', 'Scrolls', 'scroll'] as const].map(([k, name, icon]) => <button key={k} aria-label={name} title={name} aria-pressed={kind === k} onClick={() => setKind(k)}><Icon name={icon} size={20} /></button>)}</div>
            <div class="scroll-area"><Grid gear={gear} items={stash} fill={48} dim={dim} /></div>
            {kind !== 'scroll' && <Bulk gear={gear} place="stash" />}
          </section>
        )}
        <Preview gear={gear} />
        <div class="tray inventory">
          <div class="switch sides" role="group" aria-label="What you use">{([['gear', 'Gear'], ['skills', 'Skills']] as const).map(([to, name]) => (
            <button key={to} {...(to === side ? {} : hot(to))} aria-pressed={to === side} onClick={() => show(to)}>{name}<Kbd id={to} /></button>))}</div>
          {side === 'gear' ? <Doll gear={gear} dim={dim} /> : none ? <p class="no-skills">You own no skills yet. The merchant at the entrance sells them.</p> : <SkillPlaces gear={gear} dim={missed} />}
          <Bag gear={gear} dim={dim} />
          {side === 'skills' && (
            <div class="choice melee" role="group" aria-label="Melee enemies start">
              <b>Melee enemies start</b>
              <div>{([[0, 'Close'], [2, '2 steps away']] as const).map(([v, t]) => <button key={v} class="small-button" aria-pressed={g.start === v} onClick={() => { g.start = v; commit(); }}>{t}</button>)}</div>
            </div>
          )}
        </div>
        {!g.delve && <div class="switch" role="group" aria-label="Show">
          <button aria-pressed={store === 'bag'} onClick={() => setStore('bag')}>Bag {g.bag.length} of {BAG_SIZE}</button><button aria-pressed={store === 'stash'} onClick={() => setStore('stash')}>Stash {side === 'skills' ? scrolls.length : gearOnly.length}</button></div>}
        {!g.delve && side === 'gear' && <section class="numbers phone-only"><h2>Your numbers</h2><StatSheet g={g} /></section>}
      </div>
    </main>
  );
}
