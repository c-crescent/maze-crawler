import { useState } from 'preact/hooks';
import { supportSlots } from '../data/builds';
import { MAX_SKILL_LEVEL, skillXpAt } from '../data/economy';
import { aspectPoints, mainPoints, spent, TRIAL_FROM } from '../data/passives';
import { MAIN_SKILLS, SECONDARY_SKILLS, skillInfo, skillNeeds, SUPPORTS, workingLevel, type SkillId, type SupportId } from '../data/skills';
import { allPassives, buy, buyProblem, canAddPassive, levelOf, nameOf, priceOf, setPassive, setSkill, statsFor, supportFitsSlot, tierOf, toggleSupport, type GameState, type SkillSlot } from '../rules/game';
import { canRefund, canReset, refundPassive, refundPrice, resetPassives } from '../rules/merchant';
import { Bar, Coin, Fit, Head, n, SureButton } from './common';
import { Icon } from './icons';
import { DETAIL } from './NumbersScreen';
import { PassiveTree } from './PassiveTree';

type Props = { g: GameState; commit: () => void; onBack: () => void };
const ids = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[];

export function pointsLeft(g: GameState) {
  const s = spent(allPassives(g));
  return { main: mainPoints(g.level) - s.main, aspect: g.god ? aspectPoints(g.level) - s.aspect : 0 };
}
/** Why a skill can't be used with what you wear, or null. */
export function skillWarning(g: GameState, skill: SkillId): string | null {
  const info = skillInfo(skill);
  const s = statsFor(g);
  if (info.needsShield && !s.hasShield) return 'Needs a shield.';
  if (info.weapons && !s.weapons.every((w) => info.weapons!.includes(w.type))) return `Needs a ${info.weapons.join(', ')}.`;
  return null;
}

const ATTRIBUTES = { strength: 'Strength', dexterity: 'Dexterity', intelligence: 'Intelligence' } as const;
type Attribute = keyof typeof ATTRIBUTES;
const asksFor = (id: SkillId, a: Attribute) => a in (skillInfo(id).asks ?? { strength: 1 });
/** Which skills to show, by the attribute they ask for. */
function AttributeFilter({ value, onPick }: { value: Attribute | null; onPick: (a: Attribute | null) => void }) {
  return <div class="choice asks" role="group" aria-label="Skills that need"><div>{([null, ...ids(ATTRIBUTES)] as (Attribute | null)[]).map((a) => <button key={a ?? 'all'} class="small-button" aria-pressed={value === a} onClick={() => onPick(a)}>{a ? ATTRIBUTES[a] : 'All skills'}</button>)}</div></div>;
}
/** What a skill asks for at its level, red when you're short, with the level it works at now (AD2 a). */
function Needs({ g, id }: { g: GameState; id: SkillId }) {
  const s = statsFor(g);
  const level = Math.max(1, levelOf(g, id));
  const works = workingLevel(id, level, s);
  const needs = Object.entries(skillNeeds(id, level)) as [Attribute, number][];
  if (!needs.length) return <span class="needs">Needs no {ids(ATTRIBUTES).filter((a) => asksFor(id, a)).map((a) => ATTRIBUTES[a]).join(' or ')} yet</span>;
  return <span class="needs">Needs {needs.map(([a, x], i) => <>{i > 0 && ' and '}<span class={s[a] < x ? 'problems' : ''}>{x} {ATTRIBUTES[a]}</span></>)}{works < level && <span class="problems">. You’re short, so it works at level {works}</span>}</span>;
}

function Progress({ g, id }: { g: GameState; id: SkillId | SupportId }) {
  const l = levelOf(g, id);
  if (l >= MAX_SKILL_LEVEL) return <b>Level {l}</b>;
  const from = skillXpAt(l);
  return <span class="progress"><b>Level {l}</b><Bar value={g.owned[id]! - from} max={skillXpAt(l + 1) - from} kind="xp" label={`XP to level ${l + 1}`} /></span>;
}

/** What a skill does and needs. Every skill you could pick keeps room for its text, so the buttons under it stay put. */
function SkillText({ g, id }: { g: GameState; id: SkillId }) {
  const warn = skillWarning(g, id);
  return (
    <span class="skill"><Coin icon={skillInfo(id).icon} size={84} class="on" /><div><div class="line"><h3>{nameOf(id)}</h3><Progress g={g} id={id} /></div><p>{skillInfo(id).text} {DETAIL[id](workingLevel(id, levelOf(g, id), statsFor(g)))}.</p><p><Needs g={g} id={id} /></p>
      {warn && <p class="problems">{warn} You can still fight with your other skills.</p>}</div></span>
  );
}

function SlotEditor({ g, at, title, commit, asks }: { g: GameState; at: SkillSlot; title: string; commit: () => void; asks: Attribute | null }) {
  const slot = at === 'main' ? g.main : g.secondary[at];
  const options = (at === 'main' ? ids(MAIN_SKILLS) : ids(SECONDARY_SKILLS)).filter((id) => g.owned[id] !== undefined) as SkillId[];
  const shown = options.filter((id) => !asks || asksFor(id, asks) || slot?.skill === id);
  const open = supportSlots(g.level);
  const usable = slot ? ids(SUPPORTS).filter((s) => g.owned[s] !== undefined && (supportFitsSlot(g, at, s) || slot.supports.includes(s))) : [];
  const pick = (id: SkillId | null) => { setSkill(g, at, id); commit(); };
  return (
    <section class="slot">
      <h2>{title}</h2>
      <div class="card">
        {options.length ? <Fit class="texts" now={slot ? options.indexOf(slot.skill) : options.length} all={[...options.map((id) => <SkillText key={id} g={g} id={id} />), 'Empty. Pick a skill below.']} />
          : <p>Empty. The merchant at the entrance sells skills for this slot.</p>}
        {options.length > 0 && (
          <div class="picks" role="group" aria-label={title}>
            {shown.map((id) => <button key={id} aria-pressed={slot?.skill === id} onClick={() => pick(id)}><Coin icon={skillInfo(id).icon} class={slot?.skill === id ? 'on' : ''} />{nameOf(id)}</button>)}
            <button aria-pressed={!slot} onClick={() => pick(null)}><Coin icon="none" class={slot ? '' : 'on'} />Empty</button>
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
                  <Icon name={on ? 'check' : 'support'} size={26} /><span><span class="line"><b>{SUPPORTS[s].name}</b>{elsewhere && <span class="elsewhere">Now on {skillInfo(elsewhere.skill).name}</span>}</span><span>{on && !supportFitsSlot(g, at, s) ? 'Inactive: it doesn’t fit this skill. ' : ''}Level {levelOf(g, s)}: {SUPPORTS[s].text(levelOf(g, s))}</span></span>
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
  const [asks, setAsks] = useState<Attribute | null>(null);
  return (
    <main class="page skills">
      <Head title="Skills" opener="skills" onBack={onBack} />
      {!Object.keys(g.owned).length && <p>You own no skills yet. The merchant at the entrance sells them.</p>}
      {Object.keys(g.owned).length > 0 && <AttributeFilter value={asks} onPick={setAsks} />}
      <div class="slots">
        <SlotEditor g={g} at="main" title="Main skill" commit={commit} asks={asks} />
        <SlotEditor g={g} at={0} title="Secondary skill 1" commit={commit} asks={asks} />
        <SlotEditor g={g} at={1} title="Secondary skill 2" commit={commit} asks={asks} />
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
      <Head title="Passives" opener="passives" onBack={onBack}><b class="pill">{left.main} point{left.main === 1 ? '' : 's'}{g.god ? `, ${left.aspect} aspect` : ''}</b></Head>
      <PassiveTree alloc={allPassives(g)} level={g.level} god={g.god} showAspect={g.level >= TRIAL_FROM || !!g.god} canAdd={(id) => canAddPassive(g, id)} canRemove={(id) => canRefund(g, id)} refund={g.delve ? undefined : refundPrice(g)}
        onSet={(id, r) => { if (r < (allPassives(g)[id] ?? 0)) refundPassive(g, id); else setPassive(g, id, r); commit(); }} />
      <footer>{g.delve ? <p class="small">You can take points back at the entrance.</p> : <>
        {canReset(g) ? <SureButton sure="Yes, take back every point" onClick={() => { resetPassives(g); commit(); }}>Take back every point: 1 boss material</SureButton> : <button disabled>Take back every point: 1 boss material</button>}
        <span class="small">One point costs <span class={g.gold < refundPrice(g) ? 'problems' : ''}>{n(refundPrice(g))} Gold</span>, more at higher levels. You have {n(g.gold)} Gold and {g.purse.material} boss material.</span></>}</footer>
    </main>
  );
}

/** The merchant's second tab. */
export function SkillWares({ g, commit }: Omit<Props, 'onBack'>) {
  const [asks, setAsks] = useState<Attribute | null>(null);
  const all: (SkillId | SupportId)[] = [...ids(MAIN_SKILLS), ...ids(SECONDARY_SKILLS), ...ids(SUPPORTS)];
  const kind = (id: SkillId | SupportId) => (id in MAIN_SKILLS ? 'Main skill' : id in SECONDARY_SKILLS ? 'Secondary skill' : 'Support');
  return (
    <div class="shop">
      <AttributeFilter value={asks} onPick={setAsks} />
      {[1, 5, 10, 20, 35].map((tier) => (
        <section key={tier}>
          <h2>{tier === 1 ? 'From the start' : `From level ${tier}`}</h2>
          <div class="card wares">{all.filter((id) => tierOf(id) === tier && (!asks || (!(id in SUPPORTS) && asksFor(id as SkillId, asks)))).map((id) => {
            const why = buyProblem(g, id);
            const l = Math.max(1, levelOf(g, id));
            const support = id in SUPPORTS;
            const info = support ? null : skillInfo(id as SkillId);
            return (
              <div key={id} class={`node ${why === 'Owned' ? 'on' : ''}`}>
                <Coin icon={info?.icon ?? 'support'} class={why === 'Owned' ? 'on' : ''} />
                <span class="grow"><b>{info?.name ?? SUPPORTS[id as SupportId].name}</b><span class="kind">{info ? kind(id) : `Support, fits ${SUPPORTS[id as SupportId].supports.join(', ')}`}</span>
                  <span>{info ? `${info.text} ${DETAIL[id as SkillId](l)}.` : `${SUPPORTS[id as SupportId].text(l)}. Cost ×${SUPPORTS[id as SupportId].mana}.`}</span>{info && <Needs g={g} id={id as SkillId} />}</span>
                {why && why !== 'Not enough Gold' ? <span class="why">{why}</span> : <button class={why ? '' : 'primary'} disabled={!!why} title={why ?? undefined} aria-label={`Buy ${nameOf(id)} for ${priceOf(id)} Gold`} onClick={() => { if (buy(g, id)) commit(); }}>{priceOf(id)} Gold</button>}
              </div>
            );
          })}</div>
        </section>
      ))}
    </div>
  );
}
