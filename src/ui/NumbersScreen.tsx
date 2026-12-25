import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { ENEMY, FLASK, RULES, SKILL, WEAPONS, WEAPON_DAMAGE, attackShare, expectedLife, expectedSkillLevel, spellBenchmark, type EnemyRank, type WeaponType } from '../data/numbers';
import { MAX_FLOOR } from '../data/economy';
import { ASPECT_INFO, BRANCHES, GOD_IDS, passive, PASSIVE_IDS, type Branch } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, SUPPORTS, type SkillId, type SupportId } from '../data/skills';

const n = (x: number) => (x < 10 ? Math.round(x * 10) / 10 : Math.round(x)).toLocaleString('en');
const pc = (x: number) => `${Math.round(x * 100)}%`;

/** What each skill does at a level, in the words of the docs. */
export const DETAIL: Record<SkillId, (l: number) => string> = {
  cleave: (l) => `${pc(attackShare(l))} of weapon damage, ${pc(RULES.dualCleaveShare)} each when dual wielding`,
  smite: (l) => `${pc(SKILL.smite.share(l))} of weapon damage`,
  crushingBlow: (l) => `${pc(SKILL.crushingBlow.share(l))}, ${pc(SKILL.crushingBlow.double(l))} chance to double`,
  devouringTotem: (l) => `${n(SKILL.devouring.heal(l))} life per corpse; totem life ${n(spellBenchmark(l) * SKILL.totem.life)}`,
  shieldBash: (l) => `${n(SKILL.shieldBash.min(l))}–${n(SKILL.shieldBash.max(l))}, +${n(SKILL.shieldBash.per15Min(l))}–${n(SKILL.shieldBash.per15Max(l))} per 15 shield armour or evasion, ${pc(SKILL.shieldBash.stun(l))} stun`,
  exsanguinate: (l) => `${n(SKILL.exsanguinate.life(l))} life; hits for ${pc(SKILL.exsanguinate.hit(l))} of it, then ${pc(SKILL.exsanguinate.debuff(l))} over 3 turns`,
  infernalBlow: (l) => `${pc(SKILL.infernalBlow.share(l))}; explosion ${pc(SKILL.infernalBlow.explosion)} of max life`,
  rageVortex: (l) => `${n(spellBenchmark(l) * SKILL.rageVortex.share)} damage, +10% per rage spent`,
  iceCrash: (l) => `${pc(SKILL.iceCrash.share(l))}, ${pc(SKILL.iceCrash.chill(l))} chill`,
  shockWaveTotem: (l) => `${n(spellBenchmark(l) * SKILL.shockWave.share)} every 200 time, ${pc(SKILL.shockWave.knockback)} knockback`,
  steelskin: (l) => `Absorbs ${n(SKILL.steelskin.absorb(l))}`,
  determination: (l) => `${pc(SKILL.determination.armour(l))} more armour`,
  enduringCry: (l) => `${pc(SKILL.enduringCry.armour(l))} more armour, ${n(SKILL.enduringCry.regen(l) * 100)}% life per turn`,
  vitality: (l) => `${n(SKILL.vitality.regen(l))} life per turn, reserves ${n(SKILL.vitality.reserve(l))} mana`,
  berserk: (l) => `${Math.round(SKILL.berserk.turns(l))} turns`,
  meatHook: (l) => `${n(SKILL.meatHook.min(l))}–${n(SKILL.meatHook.max(l))} damage`,
  crushingFist: (l) => `${pc(SKILL.crushingFist.share(l))} of weapon damage`,
  anger: (l) => `Adds ${n(SKILL.anger.min(l))}–${n(SKILL.anger.max(l))} fire damage`,
  ancestralCry: (l) => `+${pc(SKILL.ancestralCry.resistance(l))} resistances`,
  fireball: (l) => `${n(spellBenchmark(l))} damage, ${pc(SKILL.fireball.burn)} burn chance`,
  chainLightning: (l) => `First hit ${n(spellBenchmark(l) * SKILL.chainLightning.share)}, ${pc(SKILL.chainLightning.shock)} shock chance`,
  holyFlameTotem: (l) => `${n(spellBenchmark(l) * SKILL.holyFlameTotem.share)} damage a turn; totem life ${n(spellBenchmark(l) * SKILL.totem.life)}`,
  ancestralWarchief: (l) => `${pc(SKILL.ancestralWarchief.share(l))} of weapon damage; you deal ${pc(SKILL.ancestralWarchief.melee(l))} more melee damage`,
  clarity: (l) => `${n(SKILL.clarity.mana(l))} mana per turn, reserves ${n(SKILL.clarity.reserve(l))} mana`,
  moltenShell: (l) => `+${n(SKILL.moltenShell.armour(l))} armour, explodes for ${pc(SKILL.moltenShell.explosion(l))}`,
};

function Section({ title, children }: { title: string; children: ComponentChildren }) {
  return <section><h2>{title}</h2><dl>{children}</dl></section>;
}
const Row = ({ label, value }: { label: string; value: string }) => <div class="row"><dt>{label}</dt><dd>{value}</dd></div>;

export function NumbersScreen({ onBack }: { onBack: () => void }) {
  const [floor, setFloor] = useState(1);
  const [level, setLevel] = useState(1);
  const ranks: [EnemyRank, string][] = [['normal', 'Normal member'], ['rare', 'Rare member'], ['elite', 'Elite'], ['boss', 'Boss']];
  const cost = (id: SkillId) => { const m = ({ ...MAIN_SKILLS, ...SECONDARY_SKILLS })[id].mana(level); return m ? ` · ${n(m)} mana` : ''; };
  return (
    <main class="page narrow">
      <button onClick={onBack}>Back</button>
      <h1>All numbers</h1>
      <p class="lead">These are the numbers the game uses. Compare them with the docs.</p>
      <div class="sticky">
        <label class="slider">Floor <output>{floor}</output><input type="range" min={1} max={MAX_FLOOR} value={floor} onInput={(e) => { const f = +e.currentTarget.value; setFloor(f); setLevel(Math.round(expectedSkillLevel(f))); }} /></label>
        <label class="slider">Skill level <output>{level}</output><input type="range" min={1} max={22} value={level} onInput={(e) => setLevel(+e.currentTarget.value)} /></label>
      </div>
      <Section title="Enemy life">{ranks.map(([r, t]) => <Row key={r} label={t} value={n(ENEMY.life[r](floor))} />)}</Section>
      <Section title="Enemy damage per hit, before your defences">
        {ranks.map(([r, t]) => <Row key={r} label={t} value={`${n(ENEMY.damage[r] * expectedLife(floor + ENEMY.levelsAbove[r]))} (${pc(ENEMY.damage[r])} of expected life)`} />)}
        <Row label="Boss’s big hit" value={`${n(ENEMY.bossBigHit * expectedLife(floor + 3))} (${pc(ENEMY.bossBigHit)})`} />
      </Section>
      <Section title="Enemy defences">
        <Row label="Armour" value={`${n(ENEMY.armour(floor))}, boss ${n(ENEMY.bossArmour(floor))}`} />
        <Row label="Evasion" value={n(ENEMY.evasion(floor))} />
        <Row label="Accuracy" value={n(ENEMY.accuracy(floor))} />
        <Row label="Resistances" value={pc(ENEMY.resistance(floor))} />
      </Section>
      <Section title="You">
        <Row label="Expected life" value={n(expectedLife(floor))} />
        <Row label="Life flask, mana flask" value={`${n(FLASK.life(floor))}, ${n(FLASK.mana(floor))}`} />
      </Section>
      <Section title="Weapons">{(Object.keys(WEAPONS) as WeaponType[]).map((w) => { const b = WEAPONS[w]; const d = WEAPON_DAMAGE[b.hands]; return <Row key={w} label={b.name} value={`${n(d.min(floor))}–${n(d.max(floor))} · speed ${b.speed} · crit ${n(b.crit * 100)}%`} />; })}</Section>
      <Section title="Main skills">{(Object.keys(MAIN_SKILLS) as (keyof typeof MAIN_SKILLS)[]).map((id) => <Row key={id} label={MAIN_SKILLS[id].name} value={DETAIL[id](level) + cost(id)} />)}</Section>
      <Section title="Secondary skills">{(Object.keys(SECONDARY_SKILLS) as (keyof typeof SECONDARY_SKILLS)[]).map((id) => <Row key={id} label={SECONDARY_SKILLS[id].name} value={DETAIL[id](level) + cost(id)} />)}</Section>
      <Section title="Supports">{(Object.keys(SUPPORTS) as SupportId[]).map((id) => <Row key={id} label={`Support: ${SUPPORTS[id].name}`} value={`${SUPPORTS[id].text(level)} · mana ×${SUPPORTS[id].mana}`} />)}</Section>
      {GOD_IDS.map((god) => <Section key={god} title={`${ASPECT_INFO[god].name}, ${ASPECT_INFO[god].god}’s aspect`}>{PASSIVE_IDS.filter((id) => { const p = passive(id); return p.kind === 'aspect' && p.god === god; }).map((id) => <Row key={id} label={passive(id).name} value={passive(id).text} />)}</Section>)}
      {(Object.keys(BRANCHES) as Branch[]).map((b) => PASSIVE_IDS.some((id) => passive(id).branch === b) && <Section key={b} title={`Passives: ${BRANCHES[b].name}`}>{PASSIVE_IDS.filter((id) => passive(id).branch === b).map((id) => <Row key={id} label={passive(id).name} value={passive(id).text} />)}</Section>)}
    </main>
  );
}
