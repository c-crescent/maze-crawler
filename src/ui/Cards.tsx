import type { ComponentChildren } from 'preact';
import type { Battle, Unit } from '../sim/battle';
import type { Game } from '../sim/game';
import { activeSlots, def, findSkill, heroBaseStats, maxHpOf } from '../sim/hero';
import { BossIcon, StatusIcon, WardenIcon } from './Icons';
import { itemLines, RARITY_NAME, unmetReqs, type Item } from '../sim/items';
import { FORM_NAME, formOf } from '../content/roster1';
import { missing, omen, suffering } from '../content/roster2';
import { poolOf } from '../content/util';
import { TUNING } from '../sim/tuning';
import { ELITE_MODS, type EliteModId } from '../content/eliteMods';
import { beastText, eliteText, ROLE_TEXT } from '../content/bestiary';
import { GODS } from '../content/characters';
import type { CardOf } from './App';
import { useEffect, useRef } from 'preact/hooks';

function Bar({ v, max, cls, ghost }: { v: number; max: number; cls: string; ghost?: boolean }) {
  const p = max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0;
  // The ghost is a pale copy that follows the real bar after a short delay, so each hit
  // leaves a brief trail showing how much was lost.
  return (
    <div class={`bar ${cls}`}>
      {ghost && <div class="ghost" style={{ width: `${p}%` }} />}
      <div class="fill" style={{ width: `${p}%` }} />
    </div>
  );
}

/**
 * What changed on a unit since the last frame, for the hit and attack effects. Kept outside the
 * simulation: it only compares HP and damage dealt between renders. Stamps restart the CSS
 * animations by re-keying their overlay.
 */
const fxSeen = new WeakMap<Unit, { hp: number; dealt: number; hitN: number; dealN: number; heavy: boolean }>();
/** Counts casts of a skill slot: its cooldown jumps back up when it's used. */
const castSeen = new WeakMap<object, { cd: number; n: number }>();
function castCount(slot: { cd: number }): number {
  let c = castSeen.get(slot);
  if (!c) { c = { cd: slot.cd, n: 0 }; castSeen.set(slot, c); }
  if (slot.cd > c.cd + 0.5) c.n++;
  c.cd = slot.cd;
  return c.n;
}

function unitFx(u: Unit, max: number) {
  let f = fxSeen.get(u);
  if (!f) { f = { hp: u.hp, dealt: u.dmgDealt, hitN: 0, dealN: 0, heavy: false }; fxSeen.set(u, f); }
  if (u.hp < f.hp - 0.5) { f.hitN++; f.heavy = (f.hp - u.hp) >= max * 0.15; }
  if (u.dmgDealt > f.dealt + 0.5) f.dealN++;
  f.hp = u.hp; f.dealt = u.dmgDealt;
  return f;
}

/** A ring that empties as a construct's lifetime runs out (Q6 a). */
function LifeRing({ left, max }: { left: number; max: number }) {
  const p = max > 0 ? Math.max(0, Math.min(1, left / max)) : 0;
  const c = 2 * Math.PI * 9;
  return (
    <svg class="life-ring" viewBox="0 0 24 24" aria-label={`${left.toFixed(0)} s left`} role="img">
      <title>{`Fades in ${left.toFixed(1)} s`}</title>
      <circle cx="12" cy="12" r="9" class="track" />
      <circle cx="12" cy="12" r="9" class="left" stroke-dasharray={`${c * p} ${c}`} transform="rotate(-90 12 12)" />
    </svg>
  );
}

/** Q6 a: a construct or other summon is a smaller card in the party formation. */
function SummonCard({ b, u, onOpen }: { b: Battle; u: Unit; onOpen?: () => void }) {
  const max = b.maxHp(u);
  const fx = unitFx(u, max);
  const hit = u.lastHit && b.time - u.lastHit.t < 0.8 ? u.lastHit : undefined;
  const statuses = statusChips(u, b);
  return (
    <div class={`card unit summon ${u.side === 0 ? 'ally' : 'enemy'} ${u.alive ? '' : 'dead'}`} {...opens(onOpen, u.name)}>
      {fx.hitN > 0 && <div key={`h${fx.hitN}`} class={`fx-hit ${fx.heavy ? 'heavy' : ''}`} aria-hidden="true" />}
      {fx.dealN > 0 && <div key={`d${fx.dealN}`} class="fx-deal" aria-hidden="true" />}
      <div class="name">
        <span title={u.name}>{u.name}</span>
        {u.lifetime !== undefined && u.res.maxLife > 0 && <LifeRing left={u.lifetime} max={u.res.maxLife} />}
        {hit && <span key={`f${hit.t}`} class={`float ${hit.heal ? 'heal' : ''} ${hit.crit ? `crit c${Math.min(3, hit.crit)}` : ''} ${hit.evaded ? 'miss' : ''}`}>{hitText(hit)}</span>}
      </div>
      <Bar v={u.hp} max={max} cls="hp" ghost />
      {u.ward > 0 && <Bar v={u.ward} max={Math.max(b.stat(u, 'wardMax'), u.ward)} cls="ward" />}
      {statuses.length > 0 && (
        <div class="status chips">
          {statuses.map((c) => <span class={`chip k-${c.kind}`} title={c.title}><StatusIcon k={c.icon} />{c.n !== undefined && <b>{c.n}</b>}</span>)}
        </div>
      )}
    </div>
  );
}

type Hit = NonNullable<Unit['lastHit']>;
const hitText = (hit: Hit) => (hit.evaded ? 'miss' : `${hit.heal ? '+' : ''}${hit.dmg}${'!'.repeat(Math.min(3, hit.crit))}`);

/** How many status symbols fit on a compact card; a boss's is full width. */
const CHIPS = 6, CHIPS_WIDE = 12;

/**
 * Phones: a battle card two across (ui.md → Phone fights). Heroes and bosses have their skills' names on
 * the cooldown bars; other enemies get a thin bar per skill. The last hit stands in for the HP number.
 */
function CompactCard({ cls, label, onOpen, badge, name, hp, max, ward, wardMax, skills, named, chips, hit, fx, dead }: {
  cls: string; label: string; onOpen?: () => void; badge?: ComponentChildren; name: ComponentChildren;
  hp: number; max: number; ward: number; wardMax: number; named: boolean;
  skills: { name: string; p: number; casts: number; unpaid: boolean }[]; chips: Chip[]; hit?: Hit; fx?: ReturnType<typeof unitFx>; dead: boolean;
}) {
  const fit = cls.includes('boss') ? CHIPS_WIDE : CHIPS;
  const shown = chips.length > fit ? chips.slice(0, fit - 1) : chips; // the last place is for "+n"
  return (
    <div class={`card unit compact ${cls} ${dead ? 'dead' : ''}`} {...opens(onOpen, label)}>
      {fx && fx.hitN > 0 && <div key={`h${fx.hitN}`} class={`fx-hit ${fx.heavy ? 'heavy' : ''}`} aria-hidden="true" />}
      {fx && fx.dealN > 0 && <div key={`d${fx.dealN}`} class="fx-deal" aria-hidden="true" />}
      <div class="cc-top">
        {badge}
        <span class="cc-name">{name}</span>
        {hit ? <span key={`f${hit.t}`} class={`cc-hit ${hit.heal ? 'heal' : ''} ${hit.crit ? `crit c${Math.min(3, hit.crit)}` : ''} ${hit.evaded ? 'miss' : ''}`}>{hit.heal || hit.evaded ? '' : '−'}{hitText(hit)}</span>
          : <span class="cc-hp">{Math.max(0, Math.min(Math.ceil(hp), Math.round(max)))}</span>}
      </div>
      <Bar v={hp} max={max} cls="hp" ghost />
      {(named || wardMax > 0 || ward > 0) && <Bar v={ward} max={Math.max(wardMax, ward)} cls={`ward ${ward > 0 ? '' : 'none'}`} ghost />}
      {named ? (
        <div class="cc-skills">
          {skills.map((s) => (
            <div key={s.name} class={`cc-skill ${s.unpaid ? 'unpaid' : s.p >= 1 ? 'ready' : ''}`}>
              <div class="fill" style={{ width: `${Math.max(0, Math.min(1, s.p)) * 100}%` }} />
              {s.casts > 0 && <div key={`c${s.casts}`} class="fx-cast" aria-hidden="true" />}
              <span>{s.name}</span>
            </div>
          ))}
        </div>
      ) : <div class="cc-thin">{skills.map((s) => <Bar key={s.name} v={s.p} max={1} cls="cdbar" />)}</div>}
      <div class="chips cc-chips">
        {shown.map((c) => <span class={`chip k-${c.kind}`} title={c.title}><StatusIcon k={c.icon} />{c.n !== undefined && <b>{c.n}</b>}</span>)}
        {chips.length > shown.length && <span class="cc-more" title="Tap the card to see them all">+{chips.length - shown.length}</span>}
      </div>
      {dead && <Fallen />}
    </div>
  );
}

/** Phones: a summon is a chip under its row; its statuses and time left are in its details. */
export function SummonChip({ b, u, onOpen }: { b: Battle; u: Unit; onOpen?: () => void }) {
  const max = b.maxHp(u);
  const fx = unitFx(u, max);
  return (
    <div class={`card unit summon-chip ${u.side === 0 ? 'ally' : 'enemy'}`} {...opens(onOpen, u.name)}>
      {fx.hitN > 0 && <div key={`h${fx.hitN}`} class={`fx-hit ${fx.heavy ? 'heavy' : ''}`} aria-hidden="true" />}
      <span>{u.name}</span>
      <Bar v={u.hp} max={max} cls="hp" ghost />
    </div>
  );
}

/** A battle card opens its details when clicked, tapped, or chosen with the keyboard (C5 a). */
function opens(onOpen: (() => void) | undefined, name: string) {
  if (!onOpen) return {};
  return {
    role: 'button', tabIndex: 0, 'aria-label': `${name}: details`, onClick: onOpen,
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } },
  } as const;
}

export function UnitCard({ b, u, name, onOpen, compact }: { b: Battle; u: Unit; name?: ComponentChildren; onOpen?: () => void; compact?: boolean }) {
  if (u.kind === 'summon') return <SummonCard b={b} u={u} onOpen={onOpen} />;
  const max = b.maxHp(u);
  const ward = b.stat(u, 'wardMax');
  const statuses = statusChips(u, b);
  const hit = u.lastHit && b.time - u.lastHit.t < 0.8 ? u.lastHit : undefined;
  const skills = u.skills.filter((s) => s.def.cd);
  const fx = unitFx(u, max);
  if (compact) {
    const warden = u.flags.has('warden');
    return (
      <CompactCard cls={`${u.side === 0 ? 'ally' : 'enemy'} ${u.boss ? 'boss' : ''} ${warden ? 'warden' : ''} ${u.flags.has('elite') ? 'elite' : ''}`}
        label={u.name} onOpen={onOpen} name={name ?? u.name} named={u.kind === 'hero' || !!u.boss}
        badge={u.boss ? <span class="cc-boss">{warden ? <WardenIcon /> : <BossIcon />}{warden ? 'Warden' : 'Boss'}</span>
          : u.kind === 'enemy' && u.role ? <span class="role" title={ROLE_TITLE[u.role] ?? u.role}><StatusIcon k={`role-${u.role}`} /></span>
            : u.heroId === 'wildwalker' ? <FormBadge u={u} /> : undefined}
        hp={u.hp} max={max} ward={u.ward} wardMax={ward} chips={statuses} hit={hit} fx={fx} dead={!u.alive}
        skills={skills.map((s) => ({ name: s.def.name, p: 1 - s.cd / (s.def.cd ?? 1), casts: castCount(s), unpaid: !!unpaid(u, s) }))} />
    );
  }
  return (
    <div class={`card unit ${u.side === 0 ? 'ally' : 'enemy'} ${u.alive ? '' : 'dead'} ${u.boss ? 'boss' : ''} ${u.flags.has('warden') ? 'warden' : ''} ${u.flags.has('elite') ? 'elite' : ''}`} {...opens(onOpen, u.name)}>
      {fx.hitN > 0 && <div key={`h${fx.hitN}`} class={`fx-hit ${fx.heavy ? 'heavy' : ''}`} aria-hidden="true" />}
      {fx.dealN > 0 && <div key={`d${fx.dealN}`} class="fx-deal" aria-hidden="true" />}
      {u.boss && (
        <div class="boss-tag" title={u.flags.has('warden') ? 'Warden: the end of a tier. Beat it to go deeper.' : 'Boss: the end of a region.'}>
          {u.flags.has('warden') ? <WardenIcon /> : <BossIcon />}
          <span>{u.flags.has('warden') ? 'Warden' : 'Boss'}</span>
          <span class="boss-pct">{Math.max(0, Math.ceil((u.hp / max) * 100))}%</span>
        </div>
      )}
      <div class="name">
        <span title={u.name}>{u.kind === 'enemy' && u.role && <span class="role" title={ROLE_TITLE[u.role] ?? u.role}><StatusIcon k={`role-${u.role}`} /></span>}{name ?? u.name}</span>
        {u.heroId === 'wildwalker' && <FormBadge u={u} />}
        {hit && <span key={`f${hit.t}`} class={`float ${hit.heal ? 'heal' : ''} ${hit.crit ? `crit c${Math.min(3, hit.crit)}` : ''} ${hit.evaded ? 'miss' : ''}`}>{hitText(hit)}</span>}
      </div>
      <Bar v={u.hp} max={max} cls="hp" ghost />
      <div class="nums">{Math.min(Math.ceil(u.hp), Math.round(max))}/{Math.round(max)}{u.ward > 0 && ward > 0 ? ` · ward ${Math.round(u.ward)}` : ''}</div>
      {/* The ward bar keeps its space when empty, so the card doesn't change height. */}
      <Bar v={u.ward} max={Math.max(ward, u.ward)} cls={`ward ${u.ward > 0 ? '' : 'none'}`} ghost />
      {(
        <div class="cds">
          {skills.map((s) => {
            const n = castCount(s);
            const short = unpaid(u, s);
            return (
            <div class={`cd ${short ? 'unpaid' : ''}`} title={short ? `${short}. ${s.def.desc}` : s.def.desc}>
              {n > 0 && <div key={`c${n}`} class="fx-cast" aria-hidden="true" />}
              <span>{s.def.name}</span>
              <Bar v={(s.def.cd ?? 1) - s.cd} max={s.def.cd ?? 1} cls="cdbar" />
            </div>
            );
          })}
        </div>
      )}
      <div class="status chips">
        {statuses.map((c) => (
          <span class={`chip k-${c.kind}`} title={c.title}>
            <StatusIcon k={c.icon} />
            {c.n !== undefined && <b>{c.n}</b>}
          </span>
        ))}
      </div>
      {!u.alive && <Fallen />}
    </div>
  );
}

/** A summon skill off cooldown that the Souls or Parts don't cover yet. */
function unpaid(u: Unit, s: Unit['skills'][number]): string | undefined {
  const pool = poolOf(u);
  if (!pool || s.def.cost === undefined || s.cd > 0 || (u.res[pool] ?? 0) + 1e-9 >= s.def.cost) return undefined;
  return `Needs ${s.def.cost} ${pool === 'souls' ? (s.def.cost === 1 ? 'Soul' : 'Souls') : (s.def.cost === 1 ? 'Part' : 'Parts')}`;
}

/** The Wildwalker's current form as a colored symbol; the name is in the tooltip. */
function FormBadge({ u }: { u: Unit }) {
  const f = formOf(u);
  return <span class={`form-badge f-${f}`} title={`${FORM_NAME[f]} form`}><StatusIcon k={`form-${f}`} /></span>;
}

/** Cracks and a grave marker over a fallen unit's card. */
function Fallen() {
  return (
    <>
      <svg class="crack" viewBox="0 0 230 160" preserveAspectRatio="none" aria-hidden="true">
        <path d="M120 0 L110 30 L130 52 L102 86 L120 108 L106 160 M110 30 L86 40 M102 86 L74 92 M130 52 L158 44 M120 108 L146 120" />
      </svg>
      <span class="grave" title="Fallen"><StatusIcon k="grave" /></span>
    </>
  );
}

type Chip = { icon: string; kind: 'bad' | 'ctl' | 'good' | 'res' | 'elite'; title: string; n?: string | number };

/** Statuses as small symbols: red harm, violet control, green help, gold resources (GO b). */
function statusChips(u: Unit, b: Battle): Chip[] {
  const out: Chip[] = [];
  // An elite's random modifiers come first; they stay for the whole fight.
  for (const m of u.eliteMods ?? []) { const d = ELITE_MODS[m as EliteModId]; out.push({ icon: `mod-${m}`, kind: 'elite', title: `${d.name}: ${d.desc()}` }); }
  if (u.disarm > 0) out.push({ icon: 'disarm', kind: 'ctl', title: `Disarmed: no basic attacks (${u.disarm.toFixed(1)} s)`, n: u.disarm.toFixed(1) });
  if ((u.res.ccImmuneT ?? 0) > 0) out.push({ icon: 'immune', kind: 'good', title: `Immune to control (${u.res.ccImmuneT.toFixed(1)} s)`, n: u.res.ccImmuneT.toFixed(1) });
  if (u.flags.has('controlImmune')) out.push({ icon: 'immune', kind: 'good', title: 'Immune to control' });
  if ((u.res.blurT ?? 0) > 0) out.push({ icon: 'blur', kind: 'good', title: `Blur: enemies can't target them; the next attack comes out of Blur (${u.res.blurT.toFixed(1)} s)`, n: u.res.blurT.toFixed(1) });
  if (u.side === 0 && u.alive && b.blind[0].t > 0) out.push({ icon: 'dark', kind: 'bad', title: `Darkness: ${Math.round(b.blind[0].chance * 100)}% of single-target physical attacks miss (${b.blind[0].t.toFixed(1)} s)` });
  if ((u.res.verdictT ?? 0) > 0) {
    const what = u.res.verdict === 1 ? 'Silence: every hero is silenced' : 'Stillness: every hero is disarmed';
    out.push({ icon: 'verdict', kind: 'bad', title: `Verdict of ${what} in ${u.res.verdictT.toFixed(1)} s`, n: u.res.verdictT.toFixed(1) });
  }
  if (u.heroId === 'ironclad') {
    out.push({ icon: 'pressure', kind: 'res', title: `Pressure ${u.res.pressure ?? 0}${(u.res.ocT ?? 0) > 0 ? ` · Overclocked (${u.res.ocT.toFixed(1)} s)` : ''}`, n: u.res.pressure ?? 0 });
  }
  if (u.heroId === 'augur') {
    if (u.res.last) out.push({ icon: 'wheel', kind: 'res', title: `The wheel: ${omen(u.res.last).name} (${omen(u.res.last).kind}) · next spin in ${Math.max(0, u.res.wheelT ?? 0).toFixed(1)} s` });
    if (u.res.seen && u.res.next) out.push({ icon: 'wheel-next', kind: 'res', title: `Next: ${omen(u.res.next).name} (${omen(u.res.next).kind})` });
    if (u.res.hungry) out.push({ icon: 'hunger', kind: 'res', title: `Hungry Stars ×${u.res.hungry}: +${u.res.hungry * 3}% magic power`, n: u.res.hungry });
  }
  if (u.heroId === 'penitent' && u.alive) {
    const miss = Math.round(missing(b, u) * 100);
    if (miss > 0) out.push({ icon: 'missing', kind: 'res', title: `${miss}% HP missing: he deals +${Math.round(suffering(b, u) * 100)}% damage`, n: `${miss}%` });
    if ((u.res.linkT ?? 0) > 0) out.push({ icon: 'link', kind: 'good', title: `Shared Suffering (${u.res.linkT.toFixed(1)} s)`, n: u.res.linkT.toFixed(1) });
  }
  if (u.heroId === 'marrow' && u.res.harvest) out.push({ icon: 'harvest', kind: 'res', title: `Harvest ${u.res.harvest}: summons +${u.res.harvest * 5}% damage and max HP`, n: u.res.harvest });
  const stacks = (label: string) => { const m = /×\s*(\d+)/.exec(label); return m ? Number(m[1]) : undefined; };
  if (u.stun > 0) out.push({ icon: 'stun', kind: 'ctl', title: `Stunned: ${u.stun.toFixed(1)} s`, n: u.stun.toFixed(1) });
  if (u.untargetable > 0) out.push({ icon: 'fade', kind: 'good', title: `Faded: can't be targeted (${u.untargetable.toFixed(1)} s)`, n: u.untargetable.toFixed(1) });
  if ((u.res.guard ?? 0) > 0) out.push({ icon: 'guard', kind: 'good', title: `Guard: ${Math.round(u.res.guard)} of the ward is the Justiciar's`, n: Math.round(u.res.guard) });
  if ((u.res.coverT ?? 0) > 0) out.push({ icon: 'cover', kind: 'good', title: `Covered: hits go to the protector (${u.res.coverT.toFixed(1)} s)`, n: u.res.coverT.toFixed(1) });
  if (u.silence > 0) out.push({ icon: 'silence', kind: 'ctl', title: `Silenced: ${u.silence.toFixed(1)} s`, n: u.silence.toFixed(1) });
  for (const bf of u.buffs) {
    if (!bf.label) continue;
    const secs = Number.isFinite(bf.t) ? ` (${bf.t.toFixed(1)} s)` : '';
    if (bf.status === 'slow') out.push({ icon: 'slow', kind: 'ctl', title: bf.label + secs });
    else if (bf.status === 'dread') out.push({ icon: 'dread', kind: 'ctl', title: bf.label + secs });
    else if (/water|flood/i.test(bf.label)) out.push({ icon: 'water', kind: 'bad', title: bf.label + secs, n: stacks(bf.label) });
    else if (/rivet/i.test(bf.label)) out.push({ icon: 'rivet', kind: 'bad', title: bf.label + secs, n: stacks(bf.label) });
    else if (/corro/i.test(bf.label)) out.push({ icon: 'corrode', kind: 'bad', title: bf.label + secs, n: stacks(bf.label) });
    else if (/wither/i.test(bf.label)) out.push({ icon: 'rot', kind: 'bad', title: bf.label, n: stacks(bf.label) });
    else if (/grave|hunted|sentenced|contrition|ill omen/i.test(bf.label)) out.push({ icon: 'mark', kind: 'bad', title: bf.label + secs });
    else if (/fateweave|shared suffering/i.test(bf.label)) out.push({ icon: 'link', kind: 'bad', title: bf.label + secs });
    else if (/blessing/i.test(bf.label)) continue; // shown as the control-immunity chip
    else out.push({ icon: bf.debuff ? 'down' : 'up', kind: bf.debuff ? 'bad' : 'good', title: bf.label + secs, n: stacks(bf.label) });
  }
  for (const d of u.dots) {
    const l = d.label;
    const icon = /bleed/i.test(l) ? 'bleed' : /poison|toxi/i.test(l) ? 'toxin' : /leech/i.test(l) ? 'leech' : /rot|wither/i.test(l) ? 'rot'
      : /fire/i.test(l) ? 'fire' : /water|flood/i.test(l) ? 'water' : 'bleed';
    out.push({ icon, kind: 'bad', title: `${l} (${d.t.toFixed(1)} s)`, n: stacks(l) });
  }
  for (const [k, kind] of [['wrath', 'bad'], ['chains', 'ctl'], ['valor', 'good'], ['purity', 'good']] as const) {
    if (u.res[k]) out.push({ icon: 'brand', kind, title: `${cap(k)} brand ×${u.res[k]}`, n: u.res[k] > 1 ? u.res[k] : undefined });
  }
  const pool = poolOf(u);
  if (pool && u.alive) {
    const P = TUNING.summons[pool], have = u.res[pool] ?? 0, whole = Math.floor(have + 1e-9);
    const next = P.every && have < P.max ? ` · next in ${((1 - (have - whole)) * P.every).toFixed(0)} s` : '';
    out.push(pool === 'souls'
      ? { icon: 'soul', kind: 'res', title: `Souls ${whole}/${P.max}: they pay for summons. Every enemy that dies gives ${TUNING.summons.souls.perKill}${next}`, n: whole }
      : { icon: 'salvage', kind: 'res', title: `Parts ${whole}/${P.max}: they pay for constructs${next}`, n: whole });
  }
  if (u.res.hunger) out.push({ icon: 'hunger', kind: 'res', title: `Hunger ${u.res.hunger}`, n: u.res.hunger });
  if (u.res.heat !== undefined && u.heroId === 'pistoleer') {
    if (u.res.jam > 0) out.push({ icon: 'jam', kind: 'ctl', title: `Jammed: ${u.res.jam.toFixed(1)} s`, n: u.res.jam.toFixed(1) });
    else out.push({ icon: 'heat', kind: 'res', title: `Heat ${u.res.heat}/10`, n: u.res.heat });
    if (u.res.steady) out.push({ icon: 'aim', kind: 'res', title: `Steady Aim ${u.res.steady}`, n: u.res.steady });
  }
  return out;
}

const ROLE_TITLE: Record<string, string> = Object.fromEntries(Object.entries(ROLE_TEXT).map(([k, r]) => [k, `${r.name}: ${r.text}`]));

/**
 * A party member between fights. Same fixed size and layout as their battle card, so nothing
 * jumps when a fight starts or ends: HP, ward (full; it refills each fight) and every skill ready.
 */
function heroSkills(g: Game, id: string) {
  const h = g.s.heroes[id];
  return [
    ...h.actives.slice(0, activeSlots(g.s.level)).map((sid) => (sid ? findSkill(h, sid) : undefined)),
    ...def(h).builtIns,
  ].filter((k): k is NonNullable<typeof k> => !!k && !!k.cd);
}

export function HeroCard({ g, id, name, onOpen, compact }: { g: Game; id: string; name?: ComponentChildren; onOpen?: () => void; compact?: boolean }) {
  const h = g.s.heroes[id];
  const max = maxHpOf(h);
  const s = heroBaseStats(h);
  const skills = heroSkills(g, id);
  if (compact) {
    return <CompactCard cls="ally resting" label={g.heroName(id)} onOpen={onOpen} name={name ?? g.heroName(id)} named hp={h.hp} max={max} ward={s.wardMax} wardMax={s.wardMax}
      skills={skills.map((k) => ({ name: k.name, p: 1, casts: 0, unpaid: false }))} chips={[]} dead={h.hp <= 0} />;
  }
  return (
    <div class={`card unit ally resting ${h.hp <= 0 ? 'dead' : ''}`} {...opens(onOpen, g.heroName(id))}>
      <div class="name"><span>{name ?? g.heroName(id)}</span></div>
      <Bar v={h.hp} max={max} cls="hp" ghost />
      <div class="nums">{Math.ceil(h.hp)}/{max}{s.wardMax ? ` · ward ${Math.round(s.wardMax)}` : ''}</div>
      <Bar v={s.wardMax} max={s.wardMax} cls={`ward ${s.wardMax > 0 ? '' : 'none'}`} />
      <div class="cds">
        {skills.map((k) => (
          <div class="cd" title={k.desc}>
            <span>{k.name}</span>
            <Bar v={1} max={1} cls="cdbar" />
          </div>
        ))}
      </div>
      <div class="status" />
      {h.hp <= 0 && <Fallen />}
    </div>
  );
}

/** Everything on a battle card in words: what it is, its skills, and what is on it now (C5 a). */
export function CardDetails({ g, of, onClose, onSheet }: { g: Game; of: CardOf; onClose: () => void; onSheet: (id: string) => void }) {
  const u = 'uid' in of ? g.battle?.units.find((x) => x.uid === of.uid) : undefined;
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    close.current?.focus();
    return () => from?.focus?.();
  }, []);
  const heroId = 'hero' in of ? of.hero : u?.heroId;
  const b = g.battle;
  let name = '', kind = '', hp = '';
  let text: string[] = [];
  let skills: { name: string; desc: string; note: string }[] = [];
  let chips: Chip[] = [];
  if (u && b) {
    const max = b.maxHp(u);
    name = u.name;
    const role = u.role ? ROLE_TEXT[u.role as keyof typeof ROLE_TEXT] : undefined;
    kind = u.heroId ? `${GODS[def(u.heroId).god].theme} · ${u.row} row`
      : [u.flags.has('warden') ? 'Warden' : u.boss ? 'Boss' : u.flags.has('elite') ? 'Elite' : '', u.kind === 'summon' ? `Summoned${u.lifetime !== undefined ? `, ${Math.max(0, u.lifetime).toFixed(0)} s left` : ''}` : role ? `${role.name}: ${role.text}` : '', `${u.row} row`].filter(Boolean).join(' · ');
    hp = `${Math.max(0, Math.ceil(u.hp))}/${Math.round(max)} HP${u.ward > 0 ? ` · ward ${Math.round(u.ward)}` : ''}${u.alive ? '' : ' · fallen'}`;
    text = beastText(u.species);
    skills = u.skills.filter((s) => s.def.cd).map((s) => ({ name: s.def.name, desc: s.def.desc, note: s.cd > 0 ? `ready in ${s.cd.toFixed(1)} s` : (unpaid(u, s) ?? 'ready').toLowerCase() }));
    chips = statusChips(u, b);
    const own = u.flags.has('elite') ? eliteText(u.name, u.species) : undefined;
    if (own) text = [...text, `${own.name}: ${own.text}`];
  } else if (heroId) {
    const h = g.s.heroes[heroId];
    const w = heroBaseStats(h).wardMax;
    name = g.heroName(heroId);
    kind = `${GODS[def(h).god].theme} · ${h.row} row`;
    hp = `${Math.ceil(h.hp)}/${maxHpOf(h)} HP${w ? ` · ward ${Math.round(w)}` : ''}`;
    skills = heroSkills(g, heroId).map((k) => ({ name: k.name, desc: k.desc, note: `every ${k.cd} s` }));
  }
  return (
    <div class="details-back" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div class="details" role="dialog" aria-modal="true" aria-label={name}>
        <div class="slider-head"><h3>{name}</h3><button ref={close} class="quiet" onClick={onClose}>✕ Close</button></div>
        <div class="muted small">{kind}</div>
        <div class="small">{hp}</div>
        {text.length > 0 && <div class="dt-text">{text.map((t) => <div key={t}>{t}</div>)}</div>}
        {chips.length > 0 && <h4>Active now</h4>}
        {chips.map((c, i) => <div class="dt-row" key={i}><span class={`chip k-${c.kind}`}><StatusIcon k={c.icon} />{c.n !== undefined && <b>{c.n}</b>}</span><span>{c.title}</span></div>)}
        {skills.length > 0 && <h4>Skills</h4>}
        {skills.map((s) => <div class="cx-entry" key={s.name}><div class="cx-name"><b>{s.name}</b><span class="cx-tag">{s.note}</span></div><div class="cx-text">{s.desc}</div></div>)}
        {heroId && <div class="choices"><button onClick={() => onSheet(heroId)}>Open the character sheet</button></div>}
        <div class="muted small">The game waits while this is open.</div>
      </div>
    </div>
  );
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * An item's stats, one row each, then its traits and its requirement in their own colors.
 * Given `have` (the wearer's attributes), an unmet requirement shows in red.
 */
/** An item's name in its rarity's color, then its tier as a small tag from tier 2 (`tag={false}` where the row already says it). */
export function ItemName({ it, class: cls = '', tag = true }: { it: Item; class?: string; tag?: boolean }) {
  const name = <span class={`iname rar-${it.rarity} ${cls}`} title={`${RARITY_NAME[it.rarity]}${it.tier > 1 ? ` · tier ${it.tier}` : ''}`}>{it.name}</span>;
  return <>{name}{tag && it.tier > 1 && <> <span class="tier-tag">Tier {it.tier}</span></>}</>;
}

/** What a roll tier means, for its tooltip. */
function rollTierTitle(t: number): string {
  const { affixRollMin: lo, affixRollMax: hi, affixRollTiers: n } = TUNING.items;
  const step = (hi - lo) / n;
  const top = hi - (t - 1) * step, bottom = top - step;
  return `Roll tier ${t} of ${n}${t === 1 ? ' (the best)' : t === n ? ' (the worst)' : ''}: ${Math.round(bottom * 100)}–${Math.round(top * 100)}% of the affix's size`;
}

export function ItemLines({ it, have }: { it: Item; have?: Record<'str' | 'agi' | 'int', number> }) {
  const unmet = have ? unmetReqs(it, have).length > 0 : false;
  return (
    <div class="item-lines">
      {itemLines(it).map((l) => (
        <div class={`il ${l.kind} ${l.kind === 'req' && unmet ? 'unmet' : ''}`}>
          {l.rollTier !== undefined && <span class={`atier at${l.rollTier}`} title={rollTierTitle(l.rollTier)}>T{l.rollTier}</span>}
          {l.text}
        </div>
      ))}
    </div>
  );
}
