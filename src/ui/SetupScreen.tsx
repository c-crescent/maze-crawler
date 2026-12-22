import { useState } from 'preact/hooks';
import { BUILDS, makeBuild, supportSlots, type BuildId, type FightType, type Setup, type Slot } from '../data/builds';
import { WEAPONS, expectedSkillLevel, type DefenceLine, type GearQuality, type WeaponType } from '../data/numbers';
import { BRANCHES, canAdd, canRemove, mainPoints, passive, PASSIVE_IDS, problems, ravagerPoints, spent, type Branch } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, supportFits, SUPPORTS, type MainSkillId, type SecondarySkillId, type SkillId, type SupportId } from '../data/skills';
import { makeStats } from '../rules/character';
import type { Replay } from '../rules/fight';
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

function SlotEditor<T extends SkillId>({ title, slot, options, level, skillLevel, onChange }: { title: string; slot: Slot<T> | undefined; options: T[]; level: number; skillLevel: number; onChange: (s: Slot<T> | undefined) => void }) {
  const slots = supportSlots(level);
  const fits = slot ? (Object.keys(SUPPORTS) as SupportId[]).filter((s) => SUPPORTS[s].tier <= level && supportFits(s, slot.skill)) : [];
  const toggle = (s: SupportId) => slot && onChange({ ...slot, supports: slot.supports.includes(s) ? slot.supports.filter((x) => x !== s) : [...slot.supports, s] });
  return (
    <div class="slot">
      <label>{title}
        <select value={slot?.skill ?? ''} onChange={(e) => { const v = e.currentTarget.value as T; onChange(v ? { skill: v, supports: (slot?.supports ?? []).filter((s) => supportFits(s, v)) } : undefined); }}>
          {title !== 'Main skill' && <option value="">Empty</option>}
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
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const edit = (over: Partial<Setup>) => onChange({ ...setup, ...over }, true);
  const preset = (b: BuildId, over: Partial<Setup> = {}) => {
    setBuild(b);
    const s = { ...setup, ...over };
    onChange({ ...makeBuild(b, s.floor, s.fight, s.gear, s.tuning), start: s.start }, false);
  };
  /** Changing the fight keeps your own changes, or rebuilds the ready-made build. */
  const basics = (over: Partial<Setup>) => {
    if (!custom) return preset(build, over);
    const floor = over.floor ?? setup.floor;
    onChange({ ...setup, ...over, ...(over.floor ? { level: Math.min(35, floor), skillLevel: Math.round(expectedSkillLevel(floor)) } : {}) }, true);
  };
  const tune = (over: Partial<Setup['tuning']>) => onChange({ ...setup, tuning: { ...setup.tuning, ...over } }, custom);

  const stats = makeStats(setup);
  const used = spent(setup.passives);
  const wrong = [...problems(setup.passives, setup.level)];
  for (const s of [setup.main, ...setup.secondary]) {
    if (skillInfo(s.skill).tier > setup.level) wrong.push(`${skillInfo(s.skill).name} needs level ${skillInfo(s.skill).tier}`);
    if (s.supports.length > supportSlots(setup.level)) wrong.push(`${skillInfo(s.skill).name} has too many supports`);
    for (const x of s.supports) if (SUPPORTS[x].tier > setup.level) wrong.push(`Support: ${SUPPORTS[x].name} needs level ${SUPPORTS[x].tier}`);
  }
  const info = skillInfo(setup.main.skill);
  const warn = info.needsShield && !stats.hasShield ? `${info.name} needs a shield. You can fight, but only with your other skills.`
    : info.weapons && !stats.weapons.every((w) => info.weapons!.includes(w.type)) ? `${info.name} doesn’t work with this weapon. You can fight, but only with your other skills.` : null;
  const one = (Object.keys(WEAPONS) as WeaponType[]).filter((w) => WEAPONS[w].hands === 1);
  const secondary = (index: number, s: Slot<SecondarySkillId> | undefined) => {
    const list: (Slot<SecondarySkillId> | undefined)[] = [setup.secondary[0], setup.secondary[1]];
    list[index] = s;
    edit({ secondary: list.filter((x): x is Slot<SecondarySkillId> => !!x) });
  };
  const loadReplay = () => {
    try {
      const r = JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as Replay;
      if (r.v !== 3 || !r.setup || !Array.isArray(r.actions)) throw new Error('bad replay');
      onReplay(r);
    } catch {
      setCodeError(true);
    }
  };

  return (
    <main class="page setup">
      <h1>Test a fight</h1>
      <Choice label="Floor" value={setup.floor} options={[1, 10, 20, 30].map((f) => [f, String(f)])} onPick={(floor) => basics({ floor })} />
      <label class="slider">Any floor <output>{setup.floor}</output><input type="range" min={1} max={30} value={setup.floor} onInput={(e) => basics({ floor: +e.currentTarget.value })} /></label>
      <Choice label="Fight" value={setup.fight} options={Object.entries(FIGHTS) as [FightType, string][]} onPick={(fight) => basics({ fight })} />
      <Choice label="Build" value={custom ? '' : build} options={(Object.keys(BUILDS) as BuildId[]).map((b) => [b as string, BUILDS[b].name])} onPick={(b) => preset(b as BuildId)} />
      <p class="small">{custom ? 'Your own changes. Pick a build to start over from it.' : BUILDS[build].text}</p>
      <Choice label="Melee enemies start" value={setup.start} options={[[0, 'Close'], [2, 'Far (2 steps)']]} onPick={(start) => onChange({ ...setup, start: start as Setup['start'] }, custom)} />
      <Choice label="Gear" value={setup.gear} options={Object.entries(GEARS) as [GearQuality, string][]} onPick={(gear) => basics({ gear })} />

      <dl class="summary">
        <div class="row"><dt>Level, skill level</dt><dd>{setup.level}, {setup.skillLevel}</dd></div>
        <div class="row"><dt>Life, mana</dt><dd>{n(stats.maxLife)}, {n(stats.maxMana)}</dd></div>
        <div class="row"><dt>Main skill</dt><dd>{info.name}</dd></div>
      </dl>

      {wrong.length > 0 && <ul class="problems">{wrong.map((w) => <li key={w}>{w}</li>)}</ul>}
      {warn && <p class="problems">{warn}</p>}
      <button class="primary start" disabled={wrong.length > 0} onClick={onStart}>Start fight</button>

      <details>
        <summary>Skills and supports</summary>
        <label class="slider">Skill and support level <output>{setup.skillLevel}</output><input type="range" min={1} max={20} value={setup.skillLevel} onInput={(e) => edit({ skillLevel: +e.currentTarget.value })} /></label>
        <SlotEditor title="Main skill" slot={setup.main} options={Object.keys(MAIN_SKILLS) as MainSkillId[]} level={setup.level} skillLevel={setup.skillLevel} onChange={(s) => s && edit({ main: s })} />
        {[0, 1].map((i) => (
          <SlotEditor key={i} title={`Secondary skill ${i + 1}`} slot={setup.secondary[i]} level={setup.level} skillLevel={setup.skillLevel}
            options={(Object.keys(SECONDARY_SKILLS) as SecondarySkillId[]).filter((id) => setup.secondary[1 - i]?.skill !== id)} onChange={(s) => secondary(i, s)} />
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
        <summary>Passives: {used.main} of {mainPoints(setup.level)}{ravagerPoints(setup.level) ? `, Ravager ${used.ravager} of ${ravagerPoints(setup.level)}` : ''}</summary>
        <label class="slider">Character level <output>{setup.level}</output><input type="range" min={1} max={35} value={setup.level} onInput={(e) => edit({ level: +e.currentTarget.value })} /></label>
        <button onClick={() => edit({ passives: {} })}>Clear all points</button>
        {(Object.keys(BRANCHES) as Branch[]).filter((b) => b !== 'ravager' || setup.level >= 20).map((b) => (
          <section key={b} class="branch">
            <h2>{BRANCHES[b]}</h2>
            {PASSIVE_IDS.filter((id) => passive(id).branch === b).map((id) => {
              const p = passive(id);
              const r = setup.passives[id] ?? 0;
              const set = (v: number) => { const next = { ...setup.passives, [id]: v }; if (!v) delete next[id]; edit({ passives: next }); };
              const needs = p.kind === 'rank' ? '' : p.kind === 'ravager' ? (p.requires ? ` Needs ${passive(p.requires as typeof id).name}.` : '') : ` Needs ${Object.entries(p.needs).map(([k, v]) => `${v} free points in ${BRANCHES[k as Branch]}`).join(' and ')}.`;
              return (
                <div key={id} class={`node ${p.kind} ${r ? 'on' : ''}`}>
                  <span><b>{p.name}</b><span class="small">{p.text}.{needs}</span></span>
                  <span class="stepper">
                    <button aria-label={`Remove a point from ${p.name}`} disabled={!canRemove(setup.passives, id, setup.level)} onClick={() => set(r - 1)}>−</button>
                    <output>{r}{p.kind === 'rank' ? `/${p.max}` : ''}</output>
                    <button aria-label={`Add a point to ${p.name}`} disabled={!canAdd(setup.passives, id, setup.level)} onClick={() => set(r + 1)}>+</button>
                  </span>
                </div>
              );
            })}
          </section>
        ))}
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
