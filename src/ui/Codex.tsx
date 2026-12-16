import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Game, SeenKind } from '../sim/game';
import { NODE_LABEL, type NodeType } from '../sim/maze';
import { AFFIX_KEYS, AFFIXES, bases, RARITIES, RARITY_NAME, type Item, type Slot } from '../sim/items';
import { activePool, passivePool } from '../sim/hero';
import type { SkillDef } from '../sim/battle';
import { CHARACTER_ORDER, CHARACTERS, GODS } from '../content/characters';
import { CLASSES } from '../content/classes';
import { GOD_IDS } from '../content/shrines';
import { BESTIARY, ROLE_TEXT } from '../content/bestiary';
import { ROOM_TEXT, TERMS } from '../content/glossary';
import { THEME_IDS, THEMES } from '../content/regions';
import { blessingText, BOON_IDS, BOONS, CURSE_IDS, CURSES, godTheme } from '../content/effects';
import { ELITE_MOD_IDS, ELITE_MODS } from '../content/eliteMods';
import { EVENTS } from '../content/events';
import { UNIQUES, type UniqueDef } from '../content/uniques';
import { BossIcon, GodIcon, ItemIcon, StatusIcon, WardenIcon } from './Icons';
import { ItemLines } from './Cards';

type Tab = 'characters' | 'regions' | 'items' | 'maze' | 'terms';
const TABS: [Tab, string][] = [['characters', 'Characters'], ['regions', 'Regions'], ['items', 'Items'], ['maze', 'Maze'], ['terms', 'Combat']];
const ATTR_FULL = { str: 'Strength', agi: 'Agility', int: 'Intellect' } as const;
const SLOT_NAME: Record<Slot, string> = { main: 'Main hand', off: 'Offhand', armor: 'Armor', trinket: 'Trinkets' };

/** Everything the party has met, and the rules (ui.md → Codex). What it hasn't met shows as Unknown, with a count (C2 a). */
export function Codex({ g }: { g: Game }) {
  const [tab, setTab] = useState<Tab>('characters');
  return (
    <div class="codex">
      <nav class="cx-tabs" role="tablist">
        {TABS.map(([k, name]) => <button key={k} role="tab" aria-selected={tab === k} class={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{name}</button>)}
      </nav>
      <div role="tabpanel" key={tab}>
        {tab === 'characters' && <Characters g={g} />}
        {tab === 'regions' && <Regions g={g} />}
        {tab === 'items' && <Items g={g} />}
        {tab === 'maze' && <Maze g={g} />}
        {tab === 'terms' && TERMS.map((s) => <Group key={s.title} title={s.title}>{s.terms().map((t) => <Entry key={t.name} name={t.name}>{t.text}</Entry>)}</Group>)}
      </div>
    </div>
  );
}

function Group({ title, have, of, children }: { title: ComponentChildren; have?: number; of?: number; children: ComponentChildren }) {
  return (
    <section>
      <h3>{title}{of !== undefined && <span class="cx-count">{have} of {of}</span>}</h3>
      {children}
    </section>
  );
}

function Entry({ icon, name, tag, children }: { icon?: ComponentChildren; name: ComponentChildren; tag?: ComponentChildren; children?: ComponentChildren }) {
  return (
    <div class="cx-entry">
      <div class="cx-name">{icon}<b>{name}</b>{tag && <span class="cx-tag">{tag}</span>}</div>
      {children && <div class="cx-text">{children}</div>}
    </div>
  );
}
/** One line for everything in a list that hasn't been met. */
function Unknown({ n }: { n: number }) { return n > 0 ? <div class="cx-unknown">{n === 1 ? 'Unknown' : `Unknown ×${n}`}</div> : null; }

/** A foldable entry: closed until clicked, so long lists stay short. */
function Fold({ head, children }: { head: ComponentChildren; children: ComponentChildren }) {
  const [open, setOpen] = useState(false);
  return (
    <div class={`cx-fold ${open ? 'open' : ''}`}>
      <button class="cx-head" aria-expanded={open} onClick={() => setOpen(!open)}><span class="cx-arrow">{open ? '▾' : '▸'}</span>{head}</button>
      {open && <div class="cx-body">{children}</div>}
    </div>
  );
}

function Characters({ g }: { g: Game }) {
  const known = CHARACTER_ORDER.filter((id) => g.s.unlocked.includes(id));
  const skills = (title: string, list: SkillDef[]) => (
    <>
      <h4>{title}</h4>
      {list.map((s) => <Entry key={s.id} name={s.name} tag={s.cd ? `${s.cd} s` : undefined}>{s.desc}</Entry>)}
    </>
  );
  return (
    <Group title="Followers" have={known.length} of={CHARACTER_ORDER.length}>
      {known.map((id) => {
        const d = CHARACTERS[id];
        const cls = CLASSES[d.cls];
        const own = new Set([...d.actives, ...d.passives].map((s) => s.id));
        return (
          <Fold key={id} head={<><b>{d.name}</b><span class={`cx-tag god-${d.god}`}><GodIcon god={d.god} /> {GODS[d.god].theme} · {ATTR_FULL[cls.main]}</span></>}>
            <h4>{d.gimmick.name}</h4>
            <ul class="desc">{d.gimmick.desc.map((t) => <li key={t}>{t}</li>)}</ul>
            {d.builtIns.length > 0 && skills('Built in', d.builtIns)}
            {skills(`${GODS[d.god].theme} skills`, activePool(id).filter((s) => own.has(s.id)))}
            {skills(`${GODS[d.god].theme} passives`, passivePool(id).filter((s) => own.has(s.id)))}
            {skills(`${ATTR_FULL[cls.main]} skills`, activePool(id).filter((s) => !own.has(s.id)))}
            {skills(`${ATTR_FULL[cls.main]} passives`, passivePool(id).filter((s) => !own.has(s.id)))}
          </Fold>
        );
      })}
      <Unknown n={CHARACTER_ORDER.length - known.length} />
    </Group>
  );
}

function Regions({ g }: { g: Game }) {
  const met = (kind: SeenKind, id: string) => g.s.seen[kind].includes(id);
  const known = THEME_IDS.filter((t) => met('theme', t));
  const mods = ELITE_MOD_IDS.filter((m) => met('mod', m));
  return (
    <>
      <Group title="Regions" have={known.length} of={THEME_IDS.length}>
        {known.map((t) => {
          const d = THEMES[t], z = BESTIARY[t];
          const fam = z.family.filter((e) => met('enemy', e.name));
          const big = [z.boss, z.warden].filter((e) => met('enemy', e.name));
          const total = z.family.length + 2;
          return (
            <Fold key={t} head={<><b>The {d.name}</b><span class="cx-tag">{fam.length + big.length} of {total} enemies</span></>}>
              <div class="cx-text"><i>{d.line}</i></div>
              <Entry name="Region rule">{d.rule()}</Entry>
              <Entry name={`Elites: ${z.elite.name}`}>{z.elite.text}</Entry>
              <h4>Enemies</h4>
              {fam.map((e) => <Entry key={e.name} icon={<StatusIcon k={`role-${e.role}`} />} name={e.name} tag={`${ROLE_TEXT[e.role].name} · ${e.row} row`}>{e.text}</Entry>)}
              <Unknown n={z.family.length - fam.length} />
              <h4>Boss and Warden</h4>
              {big.map((e) => <Entry key={e.name} icon={e === z.boss ? <BossIcon /> : <WardenIcon />} name={e.name} tag={e === z.boss ? 'Boss' : 'Warden'}>{e.text.map((x) => <div key={x}>{x}</div>)}</Entry>)}
              <Unknown n={2 - big.length} />
            </Fold>
          );
        })}
        <Unknown n={THEME_IDS.length - known.length} />
      </Group>
      <Group title="Elite modifiers" have={mods.length} of={ELITE_MOD_IDS.length}>
        {mods.map((m) => <Entry key={m} icon={<StatusIcon k={`mod-${m}`} />} name={ELITE_MODS[m].name}>{ELITE_MODS[m].desc()}</Entry>)}
        <Unknown n={ELITE_MOD_IDS.length - mods.length} />
      </Group>
    </>
  );
}

const RARITY_AFFIXES: Record<(typeof RARITIES)[number], string> = {
  common: 'No affixes', uncommon: '1 affix, a prefix or a suffix', rare: '1 prefix and 1 suffix', epic: '2 prefixes and 2 suffixes',
};
const affixNames = (side: 'prefix' | 'suffix', special: boolean) => AFFIX_KEYS.filter((k) => AFFIXES[k].side === side && !!AFFIXES[k].special === special).map((k) => AFFIXES[k].name).join(', ');

/** A tier-1 item to read stats from. Not a real one: it never gets an id, so the game's item count isn't touched. */
function sample(base: string, u?: UniqueDef): Item {
  const d = bases().find((x) => x.base === base)!;
  const rarity = u ? 'unique' : 'common';
  return { ...d, id: 0, name: u?.name ?? d.name, tier: 1, rarity, affixes: (u?.affixes ?? []).map(([k, roll]) => ({ k, roll })), unique: u?.id };
}

function Items({ g }: { g: Game }) {
  const all = Object.values(UNIQUES);
  const found = all.filter((u) => g.s.uniquesFound.includes(u.id));
  const row = (it: Item, key: string) => (
    <div class="cx-item" key={key}>
      <div class={`ware-icon rar-${it.rarity}`}><ItemIcon base={it.base} /></div>
      <div><span class={`iname rar-${it.rarity}`}>{it.name}</span><ItemLines it={it} /></div>
    </div>
  );
  return (
    <>
      <Group title="Uniques" have={found.length} of={all.length}>
        <p class="muted small">Shown as they are at tier 1. Each belongs to one region.</p>
        {THEME_IDS.map((t) => {
          const pool = all.filter((u) => u.theme === t), have = pool.filter((u) => found.includes(u));
          if (!g.s.seen.theme.includes(t) && !have.length) return null;
          return (
            <Fold key={t} head={<><b>The {THEMES[t].name}</b><span class="cx-tag">{have.length} of {pool.length}</span></>}>
              {have.map((u) => row(sample(u.base, u), u.id))}
              <Unknown n={pool.length - have.length} />
            </Fold>
          );
        })}
      </Group>
      <Group title="Kinds of gear">
        {(Object.keys(SLOT_NAME) as Slot[]).map((s) => <Fold key={s} head={<b>{SLOT_NAME[s]}</b>}>{bases().filter((d) => d.slot === s).map((d) => row(sample(d.base), d.base))}</Fold>)}
      </Group>
      <Group title="Rarity and affixes">
        {RARITIES.map((r) => <Entry key={r} name={<span class={`iname rar-${r}`}>{RARITY_NAME[r]}</span>}>{RARITY_AFFIXES[r]}</Entry>)}
        <Entry name={<span class="iname rar-unique">{RARITY_NAME.unique}</span>}>2 prefixes and 2 suffixes, fixed: one of them is its effect</Entry>
        <Entry name="Trinkets">The first affix is always a special one, which only trinkets get</Entry>
        <Entry name="Requirements">10 of the item's attribute and 2.5 per affix, growing 30% a tier. An affix that suits another attribute asks for that one instead.</Entry>
        <Entry name="Prefixes">{affixNames('prefix', false)}.</Entry>
        <Entry name="Suffixes">{affixNames('suffix', false)}.</Entry>
        <Entry name="Special prefixes">{affixNames('prefix', true)}.</Entry>
        <Entry name="Special suffixes">{affixNames('suffix', true)}.</Entry>
      </Group>
    </>
  );
}

function Maze({ g }: { g: Game }) {
  const met = (id: string) => g.s.seen.effect.includes(id);
  const list = (title: string, all: { id: string; icon: ComponentChildren; name: string; text: string }[]) => {
    const have = all.filter((x) => met(x.id));
    return (
      <Group title={title} have={have.length} of={all.length}>
        {have.map((x) => <Entry key={x.id} icon={x.icon} name={x.name}>{x.text}</Entry>)}
        <Unknown n={all.length - have.length} />
      </Group>
    );
  };
  const events = EVENTS.filter((e) => g.s.seen.event.includes(e.id));
  return (
    <>
      <Group title="Rooms">
        {(Object.keys(ROOM_TEXT) as NodeType[]).map((n) => <Entry key={n} icon={<span class={`node n-${n}`}><StatusIcon k={`node-${n}`} /></span>} name={NODE_LABEL[n]}>{ROOM_TEXT[n]()}</Entry>)}
      </Group>
      <p class="muted small">Blessings, boons and curses last until the region ends.</p>
      {list('Blessings', GOD_IDS.map((god) => ({ id: `bless:${god}`, icon: <GodIcon god={god} />, name: `${godTheme(god)} blessing`, text: `${blessingText(god)} (half from an offering)` })))}
      {list('Boons', BOON_IDS.map((id) => ({ id, icon: <StatusIcon k="up" />, name: BOONS[id].name, text: BOONS[id].text() })))}
      {list('Curses', CURSE_IDS.map((id) => ({ id, icon: <StatusIcon k="down" />, name: CURSES[id].name, text: CURSES[id].text() })))}
      <Group title="Events" have={events.length} of={EVENTS.length}>
        {events.map((e) => <Entry key={e.id} name={e.title} tag={e.theme ? `The ${THEMES[e.theme].name}` : 'Anywhere'}><i>{e.line}</i></Entry>)}
        <Unknown n={EVENTS.length - events.length} />
      </Group>
    </>
  );
}
