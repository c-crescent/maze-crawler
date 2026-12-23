import { supportSlots } from '../data/builds';
import { MAX_SKILL_LEVEL, skillXpAt } from '../data/economy';
import { mainPoints, ravagerPoints, spent } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, SUPPORTS, supportFits, type SkillId, type SupportId } from '../data/skills';
import { buy, buyProblem, canAddPassive, canRemovePassive, levelOf, nameOf, priceOf, setPassive, setSkill, statsFor, tierOf, toggleSupport, type GameState, type SkillSlot } from '../rules/game';
import { Bar, Head, n } from './common';
import { Icon } from './icons';
import { DETAIL } from './NumbersScreen';
import { PassiveTree } from './PassiveTree';

type Props = { g: GameState; commit: () => void; onBack: () => void };
const ids = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[];

export function pointsLeft(g: GameState) {
  const s = spent(g.passives);
  return { main: mainPoints(g.level) - s.main, ravager: g.ravager ? ravagerPoints(g.level) - s.ravager : 0 };
}
/** Why a skill can't be used with what you wear, or null. */
export function skillWarning(g: GameState, skill: SkillId): string | null {
  const info = skillInfo(skill);
  const s = statsFor(g);
  if (info.needsShield && !s.hasShield) return 'Needs a shield.';
  if (info.weapons && !s.weapons.every((w) => info.weapons!.includes(w.type))) return `Needs a ${info.weapons.join(', ')}.`;
  return null;
}

function Progress({ g, id }: { g: GameState; id: SkillId | SupportId }) {
  const l = levelOf(g, id);
  if (l >= MAX_SKILL_LEVEL) return <span class="small">Level {l}</span>;
  const from = skillXpAt(l);
  return <span class="progress"><span class="small">Level {l}</span><Bar value={g.owned[id]! - from} max={skillXpAt(l + 1) - from} kind="xp" label={`XP to level ${l + 1}`} /></span>;
}

function SlotEditor({ g, at, title, commit }: { g: GameState; at: SkillSlot; title: string; commit: () => void }) {
  const slot = at === 'main' ? g.main : g.secondary[at];
  const options = (at === 'main' ? ids(MAIN_SKILLS) : ids(SECONDARY_SKILLS)).filter((id) => g.owned[id] !== undefined) as SkillId[];
  const open = supportSlots(g.level);
  const usable = slot ? ids(SUPPORTS).filter((s) => g.owned[s] !== undefined && (supportFits(s, slot.skill) || slot.supports.includes(s))) : [];
  const warn = slot && skillWarning(g, slot.skill);
  return (
    <section class="slot">
      <label>{title}
        <select value={slot?.skill ?? ''} onChange={(e) => { setSkill(g, at, (e.currentTarget.value || null) as SkillId | null); commit(); }}>
          <option value="">Empty</option>
          {options.map((id) => <option key={id} value={id}>{nameOf(id)}</option>)}
        </select>
      </label>
      {slot && <><Progress g={g} id={slot.skill} /><p class="small">{skillInfo(slot.skill).text} {DETAIL[slot.skill](levelOf(g, slot.skill))}.</p></>}
      {warn && <p class="problems">{warn} You can still fight with your other skills.</p>}
      {slot && usable.length > 0 && (
        <div class="supports">
          <span class="legend">Supports: {slot.supports.length} of {open}</span>
          {usable.map((s) => {
            const on = slot.supports.includes(s);
            const elsewhere = !on && [g.main, ...g.secondary].find((x) => x && x !== slot && x.supports.includes(s));
            return (
              <button key={s} aria-pressed={on} disabled={!on && slot.supports.length >= open} onClick={() => { toggleSupport(g, at, s); commit(); }}>
                {nameOf(s)}<span class="small">{on && !supportFits(s, slot.skill) ? 'Inactive: it doesn’t fit this skill. ' : ''}Level {levelOf(g, s)}: {SUPPORTS[s].text(levelOf(g, s))}{elsewhere ? `. Now on ${skillInfo(elsewhere.skill).name}` : ''}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function SkillsScreen({ g, commit, onBack }: Props) {
  return (
    <main class="page">
      <Head title="Skills" onBack={onBack} />
      {!Object.keys(g.owned).length && <p>You own no skills yet. The shop at the entrance sells them.</p>}
      <SlotEditor g={g} at="main" title="Main skill" commit={commit} />
      <SlotEditor g={g} at={0} title="Secondary skill 1" commit={commit} />
      <SlotEditor g={g} at={1} title="Secondary skill 2" commit={commit} />
      <div class="choice" role="group" aria-label="Melee enemies start">
        <span class="legend">Melee enemies start</span>
        <div>{([[0, 'Close'], [2, 'Far (2 steps)']] as const).map(([v, t]) => <button key={v} aria-pressed={g.start === v} onClick={() => { g.start = v; commit(); }}>{t}</button>)}</div>
      </div>
      <p class="small">Every skill and support you own gains XP from every fight, used or not.</p>
    </main>
  );
}

export function PassivesScreen({ g, commit, onBack }: Props) {
  const left = pointsLeft(g);
  return (
    <main class="page">
      <Head title="Passives" onBack={onBack} />
      <p class="lead sticky">{left.main} point{left.main === 1 ? '' : 's'} to spend{g.ravager ? `, and ${left.ravager} Ravager point${left.ravager === 1 ? '' : 's'}` : ''}. {g.delve ? 'You can take points back at the entrance.' : 'Taking points back is free here.'}</p>
      {!g.delve && Object.keys(g.passives).length > 0 && <button onClick={() => { g.passives = {}; commit(); }}>Take back every point</button>}
      <PassiveTree alloc={g.passives} ravager={g.ravager} canAdd={(id) => canAddPassive(g, id)} canRemove={(id) => canRemovePassive(g, id)} onSet={(id, r) => { setPassive(g, id, r); commit(); }} />
    </main>
  );
}

export function ShopScreen({ g, commit, onBack }: Props) {
  const all: (SkillId | SupportId)[] = [...ids(MAIN_SKILLS), ...ids(SECONDARY_SKILLS), ...ids(SUPPORTS)];
  const kind = (id: SkillId | SupportId) => (id in MAIN_SKILLS ? 'Main skill' : id in SECONDARY_SKILLS ? 'Secondary skill' : 'Support');
  return (
    <main class="page">
      <Head title="Skill shop" onBack={onBack}><b class="gold">{n(g.gold)} Gold</b></Head>
      <p class="lead">“Everything here has been tested. Not by anyone you could ask.”</p>
      {[1, 5, 10, 20, 35].map((tier) => (
        <section key={tier}>
          <h2>{tier === 1 ? 'From the start' : `From level ${tier}`}</h2>
          {all.filter((id) => tierOf(id) === tier).map((id) => {
            const why = buyProblem(g, id);
            const l = Math.max(1, levelOf(g, id));
            const support = id in SUPPORTS;
            return (
              <div key={id} class={`node ${why === 'Owned' ? 'on' : ''}`}>
                <Icon name={support ? 'support' : skillInfo(id as SkillId).icon} size={24} />
                <span class="grow"><b>{nameOf(id)}</b><span class="small">{kind(id)}. {support ? `${SUPPORTS[id as SupportId].text(l)}. Fits: ${SUPPORTS[id as SupportId].supports.join(', ')}. Cost ×${SUPPORTS[id as SupportId].mana}.` : `${skillInfo(id as SkillId).text} ${DETAIL[id as SkillId](l)}.`}</span></span>
                <button disabled={!!why} aria-label={`Buy ${nameOf(id)} for ${priceOf(id)} Gold`} onClick={() => { if (buy(g, id)) commit(); }}>{why && why !== 'Not enough Gold' ? why : `${priceOf(id)} Gold`}</button>
              </div>
            );
          })}
        </section>
      ))}
    </main>
  );
}
