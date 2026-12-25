import { useState } from 'preact/hooks';
import { BUILDS, godOf, levelAt, makeBuild, supportSlots, type BuildId, type FightType, type Setup, type Slot } from '../data/builds';
import { MAX_FLOOR } from '../data/economy';
import { CHARACTER, WEAPONS, expectedSkillLevel, type DefenceLine, type GearQuality, type WeaponType } from '../data/numbers';
import { ASPECT_INFO, ASPECT_LEVELS, aspectPoints, canAdd, canRemove, GOD_IDS, mainPoints, passive, problems, spent, type PassiveId } from '../data/passives';
import type { GodId } from '../data/enemies';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, supportFits, SUPPORTS, type SkillId, type SupportId } from '../data/skills';
import { makeStats } from '../rules/character';
import { REPLAY_VERSION, type Replay } from '../rules/fight';
import { PassiveTree } from './PassiveTree';
import { TEST_TOOLS } from './testTools';

const FIGHTS: Record<FightType, string> = { normal: 'Normal', rare: 'Rare', elite: 'Elite', boss: 'Boss' };
const GEARS: Record<GearQuality, string> = { poor: 'Poor', normal: 'Normal', good: 'Good' };
const DEFENCES: Record<DefenceLine, string> = { armour: 'Armour', evasion: 'Evasion', ward: 'Ward', 'armour-evasion': 'Armour and evasion', 'armour-ward': 'Armour and ward', 'evasion-ward': 'Evasion and ward' };
const n = (x: number) => Math.round(x).toLocaleString('en');

function Choice<T extends string | number>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div class="choice" role="group" aria-label={label}>
      <span class="legend">{label}</span>
      <div>{options.map(([v, text]) => <button key={v} aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>)}</div>
    </div>
  );
}

function SlotEditor({ title, place, slot, options, level, skillLevel, onChange }: { title: string; place: number; slot: Slot | undefined; options: SkillId[]; level: number; skillLevel: number; onChange: (s: Slot | undefined) => void }) {
  const slots = supportSlots(level, place);
  const fits = slot ? (Object.keys(SUPPORTS) as SupportId[]).filter((s) => SUPPORTS[s].tier <= level && supportFits(s, slot.skill, slot.supports.filter((x) => x !== s))) : [];
  const toggle = (s: SupportId) => slot && onChange({ ...slot, supports: slot.supports.includes(s) ? slot.supports.filter((x) => x !== s) : [...slot.supports, s] });
  return (
    <div class="slot">
      <label>{title}
        <select value={slot?.skill ?? ''} onChange={(e) => { const v = e.currentTarget.value as SkillId; onChange(v ? { skill: v, supports: (slot?.supports ?? []).filter((s) => supportFits(s, v)) } : undefined); }}>
          {place > 0 && <option value="">Empty</option>}
          {options.map((id) => <option key={id} value={id} disabled={skillInfo(id).tier > level}>{skillInfo(id).name}{skillInfo(id).tier > level ? ` (level ${skillInfo(id).tier})` : ''}</option>)}
        </select>
      </label>
      {slot && <p class="small">{skillInfo(slot.skill).text}</p>}
      {slot && fits.length > 0 && (
        <div class="supports">
          <span class="legend">Supports: {slot.supports.length} of {slots}</span>
          {fits.map((s) => {
            const on = slot.supports.includes(s);
            return <button key={s} aria-pressed={on} disabled={!on && slot.supports.length >= slots} onClick={() => toggle(s)}>Support: {SUPPORTS[s].name}<span class="small">{SUPPORTS[s].text(skillLevel)}</span></button>;
          })}
        </div>
      )}
    </div>
  );
}

export function SetupScreen({ setup, custom, onChange, onStart, onNumbers, onReplay }: { setup: Setup; custom: boolean; onChange: (s: Setup, custom: boolean) => void; onStart: () => void; onNumbers: () => void; onReplay: (r: Replay) => void }) {
  const [build, setBuild] = useState<BuildId>('rage');
  const [god, setGod] = useState<GodId>(godOf('rage'));
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const edit = (over: Partial<Setup>) => onChange({ ...setup, ...over }, true);
  const preset = (b: BuildId, over: Partial<Setup> = {}) => {
    setBuild(b);
    setGod(godOf(b));
    const s = { ...setup, ...over };
    onChange({ ...makeBuild(b, s.floor, s.fight, s.gear, s.tuning), start: s.start }, false);
  };
  /** Changing the fight keeps your own changes, or rebuilds the ready-made build. */
  const basics = (over: Partial<Setup>) => {
    if (!custom) return preset(build, over);
    const floor = over.floor ?? setup.floor;
    onChange({ ...setup, ...over, ...(over.floor ? { level: levelAt(floor), skillLevel: Math.round(expectedSkillLevel(floor)) } : {}) }, true);
  };
  const tune = (over: Partial<Setup['tuning']>) => onChange({ ...setup, tuning: { ...setup.tuning, ...over } }, custom);

  const main = setup.main!; // the test screen always has one
  const stats = makeStats(setup);
  const used = spent(setup.passives);
  const wrong = [...problems(setup.passives, setup.level)];
  for (const [place, s] of [main, ...setup.secondary].entries()) {
    if (skillInfo(s.skill).tier > setup.level) wrong.push(`${skillInfo(s.skill).name} needs level ${skillInfo(s.skill).tier}`);
    if (s.supports.length > supportSlots(setup.level, place)) wrong.push(`${skillInfo(s.skill).name} has too many supports`);
    for (const x of s.supports) if (SUPPORTS[x].tier > setup.level) wrong.push(`Support: ${SUPPORTS[x].name} needs level ${SUPPORTS[x].tier}`);
  }
  const info = skillInfo(main.skill);
  const warn = info.needsShield && !stats.hasShield ? `${info.name} needs a shield. You can fight, but only with your other skills.`
    : info.weapons && !stats.weapons.every((w) => info.weapons!.includes(w.type)) ? `${info.name} doesn’t work with this weapon. You can fight, but only with your other skills.` : null;
  const one = (Object.keys(WEAPONS) as WeaponType[]).filter((w) => WEAPONS[w].hands === 1);
  const secondary = (index: number, s: Slot | undefined) => {
    const list: (Slot | undefined)[] = [setup.secondary[0], setup.secondary[1]];
    list[index] = s;
    edit({ secondary: list.filter((x): x is Slot => !!x) });
  };
  /** Any skill fits any place, but not two. */
  const skillsFor = (place: number) => ([...Object.keys(MAIN_SKILLS), ...Object.keys(SECONDARY_SKILLS)] as SkillId[]).filter((id) => ![main, setup.secondary[0], setup.secondary[1]].some((s, i) => i !== place && s?.skill === id));
  const loadReplay = () => {
    try {
      const r = JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as Replay;
      if (r.v !== REPLAY_VERSION || !r.setup || !Array.isArray(r.actions)) throw new Error('bad replay');
      onReplay(r);
    } catch {
      setCodeError(true);
    }
  };

  return (
    <main class="page narrow setup">
      <h1>Test a fight</h1>
      <Choice label="Floor" value={setup.floor} options={[1, 10, 30, 50, 70, 85, 100].map((f) => [f, String(f)])} onPick={(floor) => basics({ floor })} />
      <label class="slider">Any floor <output>{setup.floor}</output><input type="range" min={1} max={MAX_FLOOR} value={setup.floor} onInput={(e) => basics({ floor: +e.currentTarget.value })} /></label>
      <Choice label="Fight" value={setup.fight} options={Object.entries(FIGHTS) as [FightType, string][]} onPick={(fight) => basics({ fight })} />
      <Choice label="Build" value={custom ? '' : build} options={(Object.keys(BUILDS) as BuildId[]).map((b) => [b as string, BUILDS[b].name])} onPick={(b) => preset(b as BuildId)} />
      <p class="small">{custom ? 'Your own changes. Pick a build to start over from it.' : BUILDS[build].text}</p>
      <Choice label="Melee enemies start" value={setup.start} options={[[0, 'Close'], [2, 'Far (2 steps)']]} onPick={(start) => onChange({ ...setup, start: start as Setup['start'] }, custom)} />
      <Choice label="Gear" value={setup.gear} options={Object.entries(GEARS) as [GearQuality, string][]} onPick={(gear) => basics({ gear })} />

      <dl class="summary">
        <div class="row"><dt>Level, skill level</dt><dd>{setup.level}, {setup.skillLevel}</dd></div>
        <div class="row"><dt>Life, mana</dt><dd>{n(stats.maxLife)}, {n(stats.maxMana)}</dd></div>
        <div class="row"><dt>First skill</dt><dd>{info.name}</dd></div>
      </dl>

      {wrong.length > 0 && <ul class="problems">{wrong.map((w) => <li key={w}>{w}</li>)}</ul>}
      {warn && <p class="problems">{warn}</p>}
      <button class="primary start" disabled={wrong.length > 0} onClick={onStart}>Start fight</button>

      <details>
        <summary>Skills and supports</summary>
        <label class="slider">Skill and support level <output>{setup.skillLevel}</output><input type="range" min={1} max={22} value={setup.skillLevel} onInput={(e) => edit({ skillLevel: +e.currentTarget.value })} /></label>
        <SlotEditor title="First place" place={0} slot={main} options={skillsFor(0)} level={setup.level} skillLevel={setup.skillLevel} onChange={(s) => s && edit({ main: s })} />
        {[0, 1].map((i) => (
          <SlotEditor key={i} title={i ? 'Third place' : 'Second place'} place={i + 1} slot={setup.secondary[i]} level={setup.level} skillLevel={setup.skillLevel}
            options={skillsFor(i + 1)} onChange={(s) => secondary(i, s)} />
        ))}
      </details>

      <details>
        <summary>Weapons and armour</summary>
        <label>Weapon<select value={setup.weapon} onChange={(e) => { const weapon = e.currentTarget.value as WeaponType; edit({ weapon, offhand: WEAPONS[weapon].hands === 2 ? 'none' : setup.offhand }); }}>
          {(Object.keys(WEAPONS) as WeaponType[]).map((w) => <option key={w} value={w}>{WEAPONS[w].name} ({WEAPONS[w].hands === 1 ? 'one-handed' : 'two-handed'})</option>)}
        </select></label>
        <label>Other hand<select value={setup.offhand} disabled={WEAPONS[setup.weapon].hands === 2} onChange={(e) => edit({ offhand: e.currentTarget.value as Setup['offhand'] })}>
          <option value="none">Empty</option><option value="shield">Shield</option>{one.map((w) => <option key={w} value={w}>{WEAPONS[w].name}</option>)}
        </select></label>
        <label>Armour type<select value={setup.defence} onChange={(e) => edit({ defence: e.currentTarget.value as DefenceLine })}>
          {(Object.keys(DEFENCES) as DefenceLine[]).map((d) => <option key={d} value={d}>{DEFENCES[d]}</option>)}
        </select></label>
        <p class="small">Armour {n(stats.armour)} · evasion {n(stats.evasion)} · ward {n(stats.maxWard)} · block {n(stats.block * 100)}% · Primal resistance {n(stats.resist.primal * 100)}% · accuracy {n(stats.accuracy)}</p>
      </details>

      <details>
        <summary>Passives: {used.main} of {mainPoints(setup.level)}{aspectPoints(setup.level) ? `, aspect ${used.aspect} of ${aspectPoints(setup.level)}` : ''}</summary>
        <label class="slider">Character level <output>{setup.level}</output><input type="range" min={1} max={CHARACTER.maxLevel} value={setup.level} onInput={(e) => edit({ level: +e.currentTarget.value })} /></label>
        <button onClick={() => edit({ passives: {} })}>Clear all points</button>
        {setup.level >= ASPECT_LEVELS[0]! && <Choice label="Aspect" value={god} options={GOD_IDS.map((x) => [x as string, ASPECT_INFO[x].name])} onPick={(x) => { setGod(x as GodId); edit({ passives: Object.fromEntries(Object.entries(setup.passives).filter(([id]) => passive(id as PassiveId).kind !== 'aspect')) }); }} />}
        <PassiveTree alloc={setup.passives} level={setup.level} god={god} showAspect={setup.level >= ASPECT_LEVELS[0]!} canAdd={(id) => canAdd(setup.passives, id, setup.level)} canRemove={(id) => canRemove(setup.passives, id, setup.level)}
          onSet={(id, r) => { const next = { ...setup.passives, [id]: r }; if (!r) delete next[id]; edit({ passives: next }); }} />
      </details>

      {TEST_TOOLS && (
        <details open>
          <summary>Test tools</summary>
          <Choice label="Enemy numbers" value={setup.tuning.buildTest ? 1 : 0} options={[[0, 'Today’s'], [1, 'Build test (BT1–BT3)']]} onPick={(v) => tune({ buildTest: v === 1 })} />
          <label class="slider">Enemy life <output>{Math.round(setup.tuning.life * 100)}%</output><input type="range" min={25} max={400} step={5} value={setup.tuning.life * 100} onInput={(e) => tune({ life: +e.currentTarget.value / 100 })} /></label>
          <label class="slider">Enemy damage <output>{Math.round(setup.tuning.damage * 100)}%</output><input type="range" min={25} max={400} step={5} value={setup.tuning.damage * 100} onInput={(e) => tune({ damage: +e.currentTarget.value / 100 })} /></label>
          <button onClick={() => tune({ life: 1, damage: 1, buildTest: false })}>Reset to today’s numbers</button>
          <label>Replay code<textarea rows={2} value={code} onInput={(e) => { setCode(e.currentTarget.value); setCodeError(false); }} /></label>
          {codeError && <p class="problems">That isn’t a replay code from this version.</p>}
          <button disabled={!code.trim()} onClick={loadReplay}>Open replay</button>
          <button onClick={onNumbers}>See all numbers</button>
        </details>
      )}
    </main>
  );
}
