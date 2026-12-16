import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { Game } from '../sim/game';
import { TUNING as T } from '../sim/tuning';
import { aim, baseAccuracy, depthFactor, evadeChance, mitigation, tierOf } from '../sim/formulas';
import { ArmorIcon, AimIcon, CritIcon, Emblem, GodIcon, ItemIcon, PronounIcon, EvadeIcon, HpIcon, MagicIcon, PhysIcon, ResistIcon, WardIcon } from './Icons';
import { activePool, activeSlots, canEquip, def, effectiveAttrs, heroBaseStats, maxHpOf, passivePool, passiveSlots } from '../sim/hero';
import { describeItem, itemLabel } from '../sim/items';
import { ItemLines, ItemName } from './Cards';
import { GoldIcon } from './Icons';
import { CLASSES } from '../content/classes';
import { GODS, PRONOUNS } from '../content/characters';

const ATTRS = ['str', 'agi', 'int', 'vit'] as const;
const SLOTS = [['main', 'Main hand'], ['off', 'Offhand'], ['armor', 'Armor'], ['t1', 'Trinket 1'], ['t2', 'Trinket 2']] as const;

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
  const eff = effectiveAttrs(h);

  return (
    <div class="sheet">
      <div class="sheet-title">
        <span class="sheet-name">{d.given ?? d.name}{d.pronoun && <span class="pronoun"><PronounIcon p={d.pronoun} title={PRONOUNS[d.pronoun]} /></span>}</span>
        <button class="quiet" onClick={onClose}>{phone ? '← Party' : '✕'}</button>
      </div>
      <div class="identity">
        <div class="id-left">
          <div>Level {g.s.level} {d.name}</div>
          <div class="muted">{CLASSES[d.cls].name} · {ATTR_NAME[CLASSES[d.cls].main]}</div>
          <div class="muted god-line">{GODS[d.god].theme}<GodIcon god={d.god} />{g.s.party.includes(id) ? '' : ' · bench'}</div>
          <div class="muted" title={`${d.given ?? d.name}'s god`}>{d.patron}</div>
        </div>
        <div class="emblem" title={d.name}><Emblem id={id} /></div>
        <div class="id-right">
          {ATTRS.map((a) => (
            <button class={`attr ${h.preset === a ? 'preset' : ''}`} onClick={() => g.setPreset(id, a)}
              title={h.preset === a ? 'Preset (highlighted): free points go here when spent by preset. Click another attribute to change it.' : `Click to make ${ATTR_NAME[a]} the preset`}>
              <span>{ATTR_NAME[a]}</span><b>{eff[a]}{eff[a] > h.attrs[a] && <small class="from-gear" title={`${h.attrs[a]} own, +${eff[a] - h.attrs[a]} from gear`}> +{eff[a] - h.attrs[a]}</small>}</b>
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
        {tab === 'stats' && <StatsTab g={g} id={id} say={say} />}
        {tab === 'skills' && <SkillsTab g={g} id={id} ro={ro} say={say} />}
        {tab === 'gear' && <GearTab g={g} id={id} say={say} />}
      </div>
    </div>
  );
}

const ATTR_NAME = { str: 'Strength', agi: 'Agility', int: 'Intellect', vit: 'Vitality' } as const;

/** The tier the effects are worked out for: the current one, or at camp the one the next run starts in. */
function sheetTier(g: Game): number {
  return g.s.run ? tierOf(g.s.run.depth) : g.s.falls ? g.s.startTier : 1;
}

function StatsTab({ g, id, say }: { g: Game; id: string; say: (m: string | null) => void }) {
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
  const shot = aim(avgEnemyEvasion, s.accuracy, tier);
  const hit = 1 - shot.miss;
  const aimCrit = shot.over * T.combat.overHitCritDmg; // Q1 a: hit chance past 100%
  const max = maxHpOf(h);
  const regenPs = max * s.regen * T.recovery.inFightRegenShare;
  const critMult = T.combat.critMult + s.critDmg + aimCrit;
  const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 && x > 0 ? 1 : 0)}%`;
  // Past 100% every hit crits, and the rest is the chance of the next tier.
  const tier1 = Math.floor(s.crit), next = s.crit - tier1;
  const name = (n: number) => (n === 1 ? 'crit' : n === 2 ? 'overcrit' : 'red crit');
  const times = (n: number) => `×${(1 + (critMult - 1) * n).toFixed(2)}`;
  const critText = tier1 < 1 ? `${pct(s.crit)} chance of a crit (${times(1)})` : `Every hit is at least ${tier1 === 2 ? 'an' : 'a'} ${name(tier1)} (${times(tier1)}); ${pct(next)} chance of ${times(tier1 + 1)}`;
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
        <Tile icon={<EvadeIcon />} label="Evasion" value={pct(dodge)} title={`Dodges ${pct(dodge)} of enemy attacks, and ${pct(dodge * T.combat.evadeMagicArea)} of magic and area hits, at tier ${tier}`} />
        <Tile icon={<AimIcon />} label="Accuracy" value={pct(hit)} title={`Hits an enemy of average evasion ${pct(hit)} of the time at tier ${tier}${aimCrit > 0 ? `; the hit chance past 100% gives +${pct(aimCrit)} crit damage` : ''}`} />
        <Tile icon={<CritIcon />} label="Crit" value={pct(s.crit)} title={critText} />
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
      {line('Crit damage', times(1))}
      {line('Overcrit damage', times(2), s.crit > 1)}
      {line('Red crit damage', times(3), s.crit > 2)}
      {line('Haste', pct(s.haste), s.haste !== 0)}
      {line('Damage dealt', `${s.dmgPct < 0 ? '−' : '+'}${pct(Math.abs(s.dmgPct))}`, Math.abs(s.dmgPct) > 1e-9)}
      {line('Chance to hit (average enemy)', pct(hit))}
      {line('Crit damage from extra accuracy', `+${pct(aimCrit)}`, aimCrit > 0)}
      <h4>Defense</h4>
      {line('Physical damage taken', `−${pct(armorPct)}`)}
      {line('Magic damage taken', `−${pct(mrPct)}`)}
      {line('Enemy attacks dodged', pct(dodge))}
      {line('Magic and area hits dodged', pct(dodge * T.combat.evadeMagicArea))}
      {line('Damage taken', `${s.takenPct > 0 ? '+' : '−'}${pct(Math.abs(s.takenPct))}`, s.takenPct !== 0)}
      <Respec g={g} id={id} say={say} />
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

/** One row per slot: icon, slot and item name, its stats, and the actions. */
function GearTab({ g, id, say }: { g: Game; id: string; say: (m: string | null) => void }) {
  const h = g.s.heroes[id];
  const twoHanded = h.gear.main?.hands === 2;
  return (
    <div class="gear">
      {g.gearPending(id) && <div class="muted small">In a fight: gear changes take effect after it.</div>}
      {SLOTS.map(([slot, name]) => {
        const it = h.gear[slot];
        const blocked = slot === 'off' && twoHanded;
        const options = blocked ? [] : g.s.pack.filter((p) => canEquip(h, p, slot) === null);
        return (
          <div class={`gear-slot ${it ? `rar-edge-${it.rarity}` : 'empty'}`}>
            <div class={`gear-icon ${it ? `rar-${it.rarity}` : ''}`}><ItemIcon base={it?.base} slot={slot} /></div>
            <div class="gear-info">
              <div class="gear-slotname">{name}</div>
              {it ? (
                <>
                  <div class="gear-name"><ItemName it={it} /></div>
                  <ItemLines it={it} have={h.attrs} />
                </>
              ) : (
                <div class="gear-name muted">{blocked ? 'Held by the two-handed weapon' : 'Empty'}</div>
              )}
            </div>
            <div class="gear-actions">
              {options.length > 0 && (
                <select value="" title="Equip an item from the pack" onChange={(e) => say(g.equip(id, Number((e.target as HTMLSelectElement).value), slot))}>
                  <option value="">{it ? 'Swap…' : 'Equip…'}</option>
                  {options.map((p) => <option key={p.id} value={String(p.id)}>{itemLabel(p)} · {describeItem(p)}</option>)}
                </select>
              )}
              {it && <button class="quiet" onClick={() => say(g.unequip(id, slot))}>Unequip</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Respec, at camp: all free attribute points come back to be spent again. */
function Respec({ g, id, say }: { g: Game; id: string; say: (m: string | null) => void }) {
  const h = g.s.heroes[id];
  const cost = g.respecCost(id);
  const why = g.respecError(id);
  const pts = T.hero.levelFree * (g.s.level - 1);
  return (
    <>
      <h4>Respec</h4>
      <div class="respec">
        <div class="respec-text">
          <div>Get back all {pts} free attribute point{pts === 1 ? '' : 's'} and spend them again.</div>
          <div class="muted small">
            {h.freeRespecs > 0 ? `${h.freeRespecs} free respec${h.freeRespecs > 1 ? 's' : ''} left.` : `Costs 10 Gold × roster level.`} A new skill slot gives everyone a free one.
          </div>
        </div>
        <button disabled={!!why} title={why ?? undefined} onClick={() => say(g.respec(id))}>
          Respec · {cost ? <><GoldIcon />{cost}</> : 'Free'}
        </button>
      </div>
      {g.s.run && <div class="muted small">Only at camp.</div>}
    </>
  );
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
