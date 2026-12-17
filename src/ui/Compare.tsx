// Gear comparison (ui.md → Gear comparison): the changes an item brings, and the upgrade mark.
import { useState } from 'preact/hooks';
import type { Game } from '../sim/game';
import { fitItem, type Comparison, type Fitting } from '../sim/compare';
import type { Hero } from '../sim/hero';
import { itemLabel, type Item } from '../sim/items';

/** The screen redraws ten times a second, so a result is kept until the character's attributes or gear, or the item, change. */
const seen = new WeakMap<Item, Map<string, { key: string; fit: Fitting }>>();
function fitFor(h: Hero, it: Item): Fitting {
  const key = JSON.stringify([h.attrs, h.gear, it]);
  let by = seen.get(it);
  if (!by) { by = new Map(); seen.set(it, by); }
  const old = by.get(h.id);
  if (old?.key === key) return old.fit;
  const fit = fitItem(h, it);
  by.set(h.id, { key, fit });
  return fit;
}

const ATTR: Record<string, string> = { STR: 'Strength', AGI: 'Agility', INT: 'Intellect' };
const whyText = (why: string) => why.replace(/\b(STR|AGI|INT)\b/g, (a) => ATTR[a]);

/** Net changes in green and red, then effects gained and lost in words. */
export function Changes({ c }: { c: Comparison }) {
  return (
    <span class="cmp">
      {c.stats.length > 0
        ? <span class="cmp-stats">{c.stats.map((s) => <span class={s.good ? 'cmp-up' : 'cmp-down'}>{s.text}</span>)}</span>
        : <span class="cmp-none">No stat change</span>}
      {c.gains.map((e) => <span class="cmp-fx"><b class="cmp-up">Gains</b> {e}</span>)}
      {c.loses.map((e) => <span class="cmp-fx"><b class="cmp-down">Loses</b> {e}</span>)}
    </span>
  );
}

const partyFits = (g: Game, it: Item) => g.s.party.map((id) => ({ id, fit: fitFor(g.s.heroes[id], it) }));

/** " · ▲ Inquisitor": the party members an item improves, after its tier. */
export function UpgradeMark({ g, it }: { g: Game; it: Item }) {
  const who = partyFits(g, it).filter(({ fit }) => fit.why === undefined && fit.cmp.upgrade);
  if (!who.length) return null;
  return <> · <span class="up-mark" title="An upgrade: no stat goes down and at least one goes up">▲ {who.map(({ id }) => g.heroName(id)).join(', ')}</span></>;
}

/** On a merchant's ware: who in the party it improves, and how. */
export function Improves({ g, it }: { g: Game; it: Item }) {
  const who = partyFits(g, it).flatMap(({ id, fit }) => (fit.why === undefined && fit.cmp.upgrade ? [{ id, c: fit.cmp }] : []));
  if (!who.length) return <div class="improves cmp-none">No upgrade for the party</div>;
  return (
    <div class="improves">
      {who.map(({ id, c }) => <div key={id}><div class="up-mark">▲ {g.heroName(id)} <span class="cmp-for">{replacesText(c)}</span></div><Changes c={c} /></div>)}
    </div>
  );
}

const replacesText = (c: Comparison) => (c.replaces.length ? `for ${c.replaces.map(itemLabel).join(' and ')}` : 'empty slot');

/** The Pack's "Equip on" menu: the party with what changes, then the bench, folded. */
export function EquipMenu({ g, it, msg, onEquip }: { g: Game; it: Item; msg: string | null; onEquip: (id: string, slot: 'main' | 'off' | 'armor' | 't1' | 't2') => void }) {
  const [bench, setBench] = useState(false);
  const rows = (ids: string[]) => {
    const can: preact.ComponentChildren[] = [];
    const cannot = new Map<string, string[]>();
    for (const id of ids) {
      const fit = fitFor(g.s.heroes[id], it);
      if (fit.why !== undefined) { cannot.set(fit.why, [...(cannot.get(fit.why) ?? []), g.heroName(id)]); continue; }
      can.push(
        <button class="em-row" key={id} onClick={() => onEquip(id, fit.slot)}>
          <span class="em-top">
            <span class="em-name">{fit.cmp.upgrade && <span class="cmp-up">▲ </span>}{g.heroName(id)}</span>
            <span class="em-info">{replacesText(fit.cmp)}{g.gearPending(id) ? ' · after this fight' : ''}</span>
          </span>
          <Changes c={fit.cmp} />
        </button>,
      );
    }
    return <>{can}{[...cannot].map(([why, names]) => <div class="em-cannot" key={why}>{names.join(', ')}: <span>{whyText(why)}</span></div>)}</>;
  };
  const rest = g.s.unlocked.filter((id) => !g.s.party.includes(id));
  return (
    <div class="equip-menu">
      <div class="em-head">Equip on</div>
      {!g.canEdit() && <div class="em-note">During a fight, the party's gear changes take effect after it.</div>}
      {rows(g.s.party)}
      {rest.length > 0 && <button class="em-bench" aria-expanded={bench} onClick={() => setBench(!bench)}>Bench ({rest.length}) {bench ? '▾' : '▸'}</button>}
      {bench && rows(rest)}
      {msg && <div class="em-note warn">{msg}</div>}
    </div>
  );
}
