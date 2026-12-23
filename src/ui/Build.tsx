import { supportSlots } from '../data/builds';
import { MAX_SKILL_LEVEL, skillXpAt } from '../data/economy';
import { mainPoints, ravagerPoints, spent } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, SUPPORTS, supportFits, type SkillId, type SupportId } from '../data/skills';
import { buy, buyProblem, canAddPassive, levelOf, nameOf, priceOf, setPassive, setSkill, statsFor, tierOf, toggleSupport, type GameState, type SkillSlot } from '../rules/game';
import { canRefund, canReset, refundPassive, refundPrice, resetPassives } from '../rules/merchant';
import { Bar, Coin, Head, n, SureButton } from './common';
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
  if (l >= MAX_SKILL_LEVEL) return <b>Level {l}</b>;
  const from = skillXpAt(l);
  return <span class="progress"><b>Level {l}</b><Bar value={g.owned[id]! - from} max={skillXpAt(l + 1) - from} kind="xp" label={`XP to level ${l + 1}`} /></span>;
}

function SlotEditor({ g, at, title, commit }: { g: GameState; at: SkillSlot; title: string; commit: () => void }) {
  const slot = at === 'main' ? g.main : g.secondary[at];
  const options = (at === 'main' ? ids(MAIN_SKILLS) : ids(SECONDARY_SKILLS)).filter((id) => g.owned[id] !== undefined) as SkillId[];
  const open = supportSlots(g.level);
  const usable = slot ? ids(SUPPORTS).filter((s) => g.owned[s] !== undefined && (supportFits(s, slot.skill) || slot.supports.includes(s))) : [];
  const warn = slot && skillWarning(g, slot.skill);
  const pick = (id: SkillId | null) => { setSkill(g, at, id); commit(); };
  return (
    <section class="slot">
      <h2>{title}</h2>
      <div class="card">
        {slot ? (
          <div class="skill"><Coin icon={skillInfo(slot.skill).icon} size={84} class="on" /><div><div class="line"><h3>{nameOf(slot.skill)}</h3><Progress g={g} id={slot.skill} /></div><p>{skillInfo(slot.skill).text} {DETAIL[slot.skill](levelOf(g, slot.skill))}.</p></div></div>
        ) : <p>{options.length ? 'Empty. Pick a skill below.' : 'Empty. The merchant at the entrance sells skills for this slot.'}</p>}
        {warn && <p class="problems">{warn} You can still fight with your other skills.</p>}
        {options.length > 0 && (
          <div class="picks" role="group" aria-label={title}>
            {options.map((id) => <button key={id} aria-pressed={slot?.skill === id} onClick={() => pick(id)}><Coin icon={skillInfo(id).icon} class={slot?.skill === id ? 'on' : ''} />{nameOf(id)}</button>)}
            {slot && <button onClick={() => pick(null)}><Coin icon="none" />Empty</button>}
          </div>
        )}
        {slot && usable.length > 0 && (
          <div class="supports">
            <div class="line"><h3>Supports</h3><span>{slot.supports.length} of {open}</span></div>
            {usable.map((s) => {
              const on = slot.supports.includes(s);
              const elsewhere = !on && [g.main, ...g.secondary].find((x) => x && x !== slot && x.supports.includes(s));
              return (
                <button key={s} aria-pressed={on} disabled={!on && slot.supports.length >= open} onClick={() => { toggleSupport(g, at, s); commit(); }}>
                  <Icon name={on ? 'check' : 'support'} size={26} /><span><b>{SUPPORTS[s].name}</b><span>{on && !supportFits(s, slot.skill) ? 'Inactive: it doesn’t fit this skill. ' : ''}Level {levelOf(g, s)}: {SUPPORTS[s].text(levelOf(g, s))}{elsewhere ? `. Now on ${skillInfo(elsewhere.skill).name}` : ''}</span></span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function SkillsScreen({ g, commit, onBack }: Props) {
  return (
    <main class="page skills">
      <Head title="Skills" opener="skills" onBack={onBack} />
      {!Object.keys(g.owned).length && <p>You own no skills yet. The merchant at the entrance sells them.</p>}
      <div class="slots">
        <SlotEditor g={g} at="main" title="Main skill" commit={commit} />
        <SlotEditor g={g} at={0} title="Secondary skill 1" commit={commit} />
        <SlotEditor g={g} at={1} title="Secondary skill 2" commit={commit} />
      </div>
      <div class="choice" role="group" aria-label="Melee enemies start">
        <h2>Melee enemies start</h2>
        <div>{([[0, 'Close'], [2, 'Far (2 steps)']] as const).map(([v, t]) => <button key={v} aria-pressed={g.start === v} onClick={() => { g.start = v; commit(); }}>{t}</button>)}</div>
      </div>
      <p class="small">Every skill and support you own gains XP from every fight, used or not.</p>
    </main>
  );
}

export function PassivesScreen({ g, commit, onBack }: Props) {
  const left = pointsLeft(g);
  return (
    <main class="page passives">
      <Head title="Passives" opener="passives" onBack={onBack}><b class="pill">{left.main} point{left.main === 1 ? '' : 's'}{g.ravager ? `, ${left.ravager} Ravager` : ''}</b></Head>
      <PassiveTree alloc={g.passives} ravager={g.ravager} canAdd={(id) => canAddPassive(g, id)} canRemove={(id) => canRefund(g, id)} refund={g.delve ? undefined : refundPrice(g)}
        onSet={(id, r) => { if (r < (g.passives[id] ?? 0)) refundPassive(g, id); else setPassive(g, id, r); commit(); }} />
      <footer>{g.delve ? <p class="small">You can take points back at the entrance.</p> : <>
        {canReset(g) ? <SureButton sure="Yes, take back every point" onClick={() => { resetPassives(g); commit(); }}>Take back every point: 1 boss material</SureButton> : <button disabled>Take back every point: 1 boss material</button>}
        <span class="small">One point costs <span class={g.gold < refundPrice(g) ? 'problems' : ''}>{n(refundPrice(g))} Gold</span>, more at higher levels. You have {n(g.gold)} Gold and {g.purse.material} boss material.</span></>}</footer>
    </main>
  );
}

/** The merchant's second tab. */
export function SkillWares({ g, commit }: Omit<Props, 'onBack'>) {
  const all: (SkillId | SupportId)[] = [...ids(MAIN_SKILLS), ...ids(SECONDARY_SKILLS), ...ids(SUPPORTS)];
  const kind = (id: SkillId | SupportId) => (id in MAIN_SKILLS ? 'Main skill' : id in SECONDARY_SKILLS ? 'Secondary skill' : 'Support');
  return (
    <div class="shop">
      {[1, 5, 10, 20, 35].map((tier) => (
        <section key={tier}>
          <h2>{tier === 1 ? 'From the start' : `From level ${tier}`}</h2>
          <div class="card wares">{all.filter((id) => tierOf(id) === tier).map((id) => {
            const why = buyProblem(g, id);
            const l = Math.max(1, levelOf(g, id));
            const support = id in SUPPORTS;
            const info = support ? null : skillInfo(id as SkillId);
            return (
              <div key={id} class={`node ${why === 'Owned' ? 'on' : ''}`}>
                <Coin icon={info?.icon ?? 'support'} class={why === 'Owned' ? 'on' : ''} />
                <span class="grow"><b>{info?.name ?? SUPPORTS[id as SupportId].name}</b><span class="kind">{info ? kind(id) : `Support, fits ${SUPPORTS[id as SupportId].supports.join(', ')}`}</span>
                  <span>{info ? `${info.text} ${DETAIL[id as SkillId](l)}.` : `${SUPPORTS[id as SupportId].text(l)}. Cost ×${SUPPORTS[id as SupportId].mana}.`}</span></span>
                {why && why !== 'Not enough Gold' ? <span class="why">{why}</span> : <button class={why ? '' : 'primary'} disabled={!!why} title={why ?? undefined} aria-label={`Buy ${nameOf(id)} for ${priceOf(id)} Gold`} onClick={() => { if (buy(g, id)) commit(); }}>{priceOf(id)} Gold</button>}
              </div>
            );
          })}</div>
        </section>
      ))}
    </div>
  );
}
