import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { Game } from '../sim/game';
import { TUNING as T } from '../sim/tuning';
import { baseAccuracy, depthFactor, evadeChance, mitigation, tierOf } from '../sim/formulas';
import { ArmorIcon, AimIcon, CritIcon, Emblem, GodIcon, ItemIcon, PronounIcon, EvadeIcon, HpIcon, MagicIcon, PhysIcon, ResistIcon, WardIcon } from './Icons';
import { activePool, activeSlots, canEquip, def, heroBaseStats, maxHpOf, passivePool, passiveSlots } from '../sim/hero';
import { describeItem, type Item } from '../sim/items';
import { CLASSES } from '../content/classes';
import { GODS, PRONOUNS } from '../content/characters';

const ATTRS = ['str', 'agi', 'int', 'vit'] as const;
const SLOTS = [['main', 'Main hand'], ['off', 'Offhand'], ['armor', 'Armor']] as const;

type SheetTab = 'stats' | 'skills' | 'gear';
let lastTab: SheetTab = 'stats'; // switching characters keeps the tab

/** One character's sheet: a panel beside the Party pane (on phones, in the Party slide-out). */
export function CharacterSheet({ g, id, onClose, phone }: { g: Game; id: string; onClose: () => void; phone: boolean }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTabState] = useState<SheetTab>(lastTab);
  const setTab = (t: SheetTab) => { lastTab = t; setTabState(t); };
  const h = g.s.heroes[id];
  const d = def(id);
  const ro = !g.canEdit();
  const say = (m: string | null) => setMsg(m);

  return (
    <div class="sheet">
      <div class="sheet-title">
        <span class="sheet-name">{d.given ?? d.name}{d.pronoun && <span class="pronoun"><PronounIcon p={d.pronoun} title={PRONOUNS[d.pronoun]} /></span>}</span>
        <button class="quiet" onClick={onClose}>{phone ? '← Party' : '✕'}</button>
      </div>
      <div class="identity">
        <div class="id-left">
          <div>Level {g.s.level} {d.name}</div>
          <div class="muted">{ATTR_NAME[CLASSES[d.cls].main]} aligned</div>
          <div class="muted">{GODS[d.god].theme}{g.s.party.includes(id) ? '' : ' · bench'}</div>
          <div class="muted god-line">{GODS[d.god].name ?? ''}<GodIcon god={d.god} /></div>
        </div>
        <div class="emblem" title={d.name}><Emblem id={id} /></div>
        <div class="id-right">
          {ATTRS.map((a) => (
            <button class={`attr ${h.preset === a ? 'preset' : ''}`} onClick={() => g.setPreset(id, a)}
              title={h.preset === a ? 'Preset (highlighted): free points go here when spent by preset. Click another attribute to change it.' : `Click to make ${ATTR_NAME[a]} the preset`}>
              <span>{ATTR_NAME[a]}</span><b>{h.attrs[a]}</b>
            </button>
          ))}
        </div>
      </div>

      <nav class="sheet-tabs">
        {(['stats', 'skills', 'gear'] as SheetTab[]).map((t) => (
          <button class={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{{ stats: 'Stats', skills: 'Skills', gear: 'Gear' }[t]}</button>
        ))}
      </nav>

      {/* Only the tab's content scrolls; the title, identity block and tabs stay put. */}
      <div class="sheet-body">
        {msg && <div class="notice warn small">{msg}</div>}
        {tab === 'stats' && <StatsTab g={g} id={id} />}
        {tab === 'skills' && <SkillsTab g={g} id={id} ro={ro} say={say} />}
        {tab === 'gear' && <GearTab g={g} id={id} ro={ro} say={say} />}
      </div>
    </div>
  );
}

const ATTR_NAME = { str: 'Strength', agi: 'Agility', int: 'Intellect', vit: 'Vitality' } as const;

/** The tier the effects are worked out for: the current one, or at camp the one the next run starts in. */
function sheetTier(g: Game): number {
  return tierOf(g.s.run ? g.s.run.depth : 0);
}

function StatsTab({ g, id }: { g: Game; id: string }) {
  const h = g.s.heroes[id];
  const s = heroBaseStats(h);
  const tier = sheetTier(g);
  const f = depthFactor(tier);
  const roles = Object.values(T.enemies.roles) as { evasion: number }[];
  const avgEnemyEvasion = (roles.reduce((n, r) => n + r.evasion, 0) / roles.length) * f;
  const enemyAcc = baseAccuracy(tier);
  const armorPct = mitigation(s.armor, tier);
  const mrPct = mitigation(s.mr, tier);
  const dodge = evadeChance(s.evasion, enemyAcc);
  const hit = 1 - evadeChance(avgEnemyEvasion, enemyAcc + s.accuracy);
  const max = maxHpOf(h);
  const regenPs = max * s.regen * T.recovery.inFightRegenShare;
  const critMult = T.combat.critMult + s.critDmg;
  const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 && x > 0 ? 1 : 0)}%`;
  const line = (label: string, value: string, show = true) => show && <div class="dline"><span>{label}</span><span>{value}</span></div>;
  return (
    <div class="stats">
      <div class="tiles big">
        <Tile icon={<HpIcon />} label="HP" value={`${Math.ceil(h.hp)}/${max}`} />
        <Tile icon={<WardIcon />} label="Ward" value={Math.round(s.wardMax)} />
        <Tile icon={<PhysIcon />} label="Physical" value={Math.round(s.physPower)} />
        <Tile icon={<MagicIcon />} label="Magic" value={Math.round(s.magicPower)} />
      </div>
      <div class="tiles small">
        <Tile icon={<ArmorIcon />} label="Armor" value={pct(armorPct)} title={`Takes ${pct(armorPct)} less physical damage at tier ${tier}`} />
        <Tile icon={<ResistIcon />} label="Resist" value={pct(mrPct)} title={`Takes ${pct(mrPct)} less magic damage at tier ${tier}`} />
        <Tile icon={<EvadeIcon />} label="Evasion" value={pct(dodge)} title={`Dodges ${pct(dodge)} of enemy attacks at tier ${tier}`} />
        <Tile icon={<AimIcon />} label="Accuracy" value={pct(hit)} title={`Hits an enemy of average evasion ${pct(hit)} of the time at tier ${tier}`} />
        <Tile icon={<CritIcon />} label="Crit" value={pct(s.crit)} title={`${pct(s.crit)} chance to deal ×${critMult.toFixed(2)} damage`} />
      </div>
      <div class="muted small tier-note">Effects at tier {tier}{g.s.run ? '' : ', where the next run starts'}.</div>

      <h4>Life</h4>
      {line('Maximum HP', String(max))}
      {line('HP regained per second in a fight', regenPs.toFixed(1), regenPs > 0)}
      <h4>Ward</h4>
      {line('Maximum ward', String(Math.round(s.wardMax)))}
      <h4>Offense</h4>
      {line('Physical power', String(Math.round(s.physPower)))}
      {line('Magic power', String(Math.round(s.magicPower)))}
      {line('Crit chance', pct(s.crit))}
      {line('Crit damage', `×${critMult.toFixed(2)}`)}
      {line('Haste', pct(s.haste), s.haste !== 0)}
      {line('Damage dealt', `+${pct(s.dmgPct)}`, s.dmgPct !== 0)}
      {line('Chance to hit (average enemy)', pct(hit))}
      <h4>Defense</h4>
      {line('Physical damage taken', `−${pct(armorPct)}`)}
      {line('Magic damage taken', `−${pct(mrPct)}`)}
      {line('Enemy attacks dodged', pct(dodge))}
      {line('Damage taken', `${s.takenPct > 0 ? '+' : '−'}${pct(Math.abs(s.takenPct))}`, s.takenPct !== 0)}
    </div>
  );
}

function Tile({ icon, label, value, title }: { icon: ComponentChildren; label: string; value: string | number; title?: string }) {
  return (
    <div class="tile" title={title}>
      <div class="tile-icon">{icon}</div>
      <div class="tile-label">{label}</div>
      <div class="tile-value">{value}</div>
    </div>
  );
}

function SkillsTab({ g, id, ro, say }: { g: Game; id: string; ro: boolean; say: (m: string | null) => void }) {
  const h = g.s.heroes[id];
  const d = def(id);
  const nA = activeSlots(g.s.level);
  const nP = passiveSlots(g.s.level);
  return (
    <>
      <section>
        <h4>Gimmick: {d.gimmick.name}</h4>
        <ul class="desc">{d.gimmick.desc.map((l) => <li>{l}</li>)}</ul>
      </section>
      <section>
        <h4>Active skills <span class="muted">({nA} of 4 slots open; more at levels 5, 15, 30)</span></h4>
        {[0, 1, 2, 3].map((i) => (
          <SkillSelect locked={i >= nA} ro={ro} value={h.actives[i] ?? null} pool={activePool(id)}
            onChange={(v) => say(g.setSkill(id, 'active', i, v))} />
        ))}
        <h4>Passive skills <span class="muted">({nP} of 3 slots open; at levels 10, 20, 40)</span></h4>
        {[0, 1, 2].map((i) => (
          <SkillSelect locked={i >= nP} ro={ro} value={h.passives[i] ?? null} pool={passivePool(id)}
            onChange={(v) => say(g.setSkill(id, 'passive', i, v))} />
        ))}
      </section>
    </>
  );
}

/** One fixed-height row per slot: icon, slot and item name, its stats, and the actions. */
function GearTab({ g, id, ro, say }: { g: Game; id: string; ro: boolean; say: (m: string | null) => void }) {
  const h = g.s.heroes[id];
  const twoHanded = h.gear.main?.hands === 2;
  return (
    <div class="gear">
      {SLOTS.map(([slot, name]) => {
        const it = h.gear[slot];
        const blocked = slot === 'off' && twoHanded;
        const options = blocked ? [] : g.s.pack.filter((p) => canEquip(h, p, slot) === null);
        return (
          <div class={`gear-slot ${it ? '' : 'empty'}`}>
            <div class="gear-icon"><ItemIcon base={it?.base} slot={slot} /></div>
            <div class="gear-info">
              <div class="gear-slotname">{name}</div>
              {it ? (
                <>
                  <div class="gear-name">{it.name}</div>
                  <div class="gear-stats">{itemChips(it).map((c) => <span>{c}</span>)}</div>
                </>
              ) : (
                <div class="gear-name muted">{blocked ? 'Held by the two-handed weapon' : 'Empty'}</div>
              )}
            </div>
            {!ro && (
              <div class="gear-actions">
                {options.length > 0 && (
                  <select value="" title="Equip an item from the pack" onChange={(e) => say(g.equip(id, Number((e.target as HTMLSelectElement).value), slot))}>
                    <option value="">{it ? 'Swap…' : 'Equip…'}</option>
                    {options.map((p) => <option value={p.id}>{p.name} · {describeItem(p)}</option>)}
                  </select>
                )}
                {it && <button class="quiet" onClick={() => say(g.unequip(id, slot))}>Unequip</button>}
              </div>
            )}
          </div>
        );
      })}
      {/* Trinkets carry only affixes, which arrive in 0.2 (FT a): shown locked so the layout is final. */}
      {['Trinket 1', 'Trinket 2'].map((name) => (
        <div class="gear-slot empty locked" title="Trinkets carry only affixes, which arrive in 0.2">
          <div class="gear-icon"><ItemIcon base="trinket" /></div>
          <div class="gear-info">
            <div class="gear-slotname">{name}</div>
            <div class="gear-name muted">Coming in 0.2</div>
          </div>
        </div>
      ))}
    </div>
  );
}

const ATTR_FULL = { str: 'Strength', agi: 'Agility', int: 'Intellect' } as const;

/** An item's stats as short chips, with its requirement in full words. */
function itemChips(it: Item): string[] {
  const parts = describeItem(it).split(' · ').filter((p) => !p.startsWith('needs '));
  parts.push(`Needs ${it.req} ${ATTR_FULL[it.attr]}`);
  return parts;
}

function SkillSelect({ locked, ro, value, pool, onChange }: {
  locked: boolean; ro: boolean; value: string | null;
  pool: { id: string; name: string; desc: string; cd?: number; strand?: string; map?: boolean }[];
  onChange: (v: string | null) => void;
}) {
  if (locked) return <div class="skill locked">Locked</div>;
  const cur = pool.find((p) => p.id === value);
  return (
    <div class="skill">
      <select disabled={ro} value={value ?? ''} onChange={(e) => onChange((e.target as HTMLSelectElement).value || null)}>
        <option value="">(empty)</option>
        {pool.map((p) => <option value={p.id}>{p.name}{p.cd ? ` (${p.cd} s)` : ''}{p.strand ? ` · ${p.strand}` : ' · class'}</option>)}
      </select>
      {cur && <div class="muted small">{cur.desc}</div>}
    </div>
  );
}
