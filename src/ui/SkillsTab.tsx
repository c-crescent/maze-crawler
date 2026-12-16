import { useState } from 'preact/hooks';
import type { Game } from '../sim/game';
import type { SkillDef } from '../sim/battle';
import { TUNING as T } from '../sim/tuning';
import { activePool, activeSlots, def, passivePool, passiveSlots } from '../sim/hero';
import { GODS } from '../content/characters';
import { SKILL_INFO } from '../content/skillInfo';
import { ChevronIcon, SkillIcon } from './Icons';

type Kind = 'active' | 'passive';
type Filter = 'all' | 'domain' | 'class';

/** The character's slots on top, then every skill that fits the chosen slot's kind. Locked slots can be picked to browse. */
export function SkillsTab({ g, id, ro, say }: { g: Game; id: string; ro: boolean; say: (m: string | null) => void }) {
  const h = g.s.heroes[id];
  const d = def(id);
  const open = { active: activeSlots(g.s.level), passive: passiveSlots(g.s.level) };
  const levels = { active: T.hero.activeSlotLevels, passive: T.hero.passiveSlotLevels };
  const pools: Record<Kind, SkillDef[]> = { active: activePool(id), passive: passivePool(id) };
  const list = (k: Kind) => (k === 'active' ? h.actives : h.passives);
  const [sel, setSel] = useState<{ kind: Kind; i: number }>(() => {
    const free = Array.from({ length: open.active }, (_, i) => i).find((i) => !h.actives[i]);
    return { kind: 'active', i: free ?? 0 };
  });
  const [filter, setFilter] = useState<Filter>('all');
  const set = (kind: Kind, i: number, skill: string | null) => say(g.setSkill(id, kind, i, skill));

  const slot = (kind: Kind, i: number) => {
    const isOpen = i < open[kind];
    const sid = isOpen ? list(kind)[i] : null;
    const sk = pools[kind].find((s) => s.id === sid);
    const on = sel.kind === kind && sel.i === i;
    const move = (to: number) => { set(kind, to, sk!.id); setSel({ kind, i: to }); }; // setSkill swaps the two slots
    return (
      <div key={`${kind}${i}`} class={`sk-slot ${on ? 'sel' : ''} ${sk ? '' : 'vacant'} ${isOpen ? '' : 'locked'}`}>
        <button class="sk-pick" aria-pressed={on} onClick={() => setSel({ kind, i })}>
          <span class="sk-icon"><SkillIcon k={sk ? SKILL_INFO[sk.id].icon : 'empty'} /></span>
          <span class="sk-text">
            <span class="sk-name">{sk ? sk.name : isOpen ? 'Empty: choose a skill' : 'Locked'}</span>
            <span class="sk-note">{!isOpen ? `Opens at level ${levels[kind][i]}` : sk ? (sk.cd ? `Every ${sk.cd} s` : 'On') : 'Slot is open'}</span>
          </span>
        </button>
        {sk && kind === 'active' && open.active > 1 && (
          <>
            <button class="sk-move" disabled={ro || i === 0} aria-label={`Move ${sk.name} up`} onClick={() => move(i - 1)}><ChevronIcon up /></button>
            <button class="sk-move" disabled={ro || i >= open.active - 1} aria-label={`Move ${sk.name} down`} onClick={() => move(i + 1)}><ChevronIcon /></button>
          </>
        )}
      </div>
    );
  };

  const selOpen = sel.i < open[sel.kind];
  const opensAt = levels[sel.kind][sel.i];
  const card = (s: SkillDef) => {
    const info = SKILL_INFO[s.id];
    const at = list(sel.kind).slice(0, open[sel.kind]).indexOf(s.id);
    const here = at === sel.i;
    const label = !selOpen ? `Slot opens at level ${opensAt}`
      : here ? `Remove from slot ${at + 1}`
        : at >= 0 ? `In slot ${at + 1}: ${list(sel.kind)[sel.i] ? 'swap with' : 'move to'} slot ${sel.i + 1}`
          : `Put in slot ${sel.i + 1}`;
    return (
      <article key={s.id} class={`sk-card ${here ? 'here' : ''} ${at >= 0 ? 'used' : ''}`}>
        <div class="sk-card-top">
          <span class="sk-icon"><SkillIcon k={info.icon} /></span>
          <div class="sk-text">
            <span class="sk-name">{s.name}</span>
            <span class="sk-note">{[...info.tags, s.strand ?? 'Class'].join(' · ')}</span>
          </div>
          {s.cd ? <span class="sk-cd">{s.cd} s</span> : null}
        </div>
        <p class="sk-desc">{s.desc}</p>
        {info.waits && <p class="sk-note">{info.waits}</p>}
        <button disabled={ro || !selOpen} onClick={() => set(sel.kind, sel.i, here ? null : s.id)}>{label}</button>
      </article>
    );
  };

  // Domain skills carry a strand; class skills don't.
  const shown = pools[sel.kind].filter((s) => filter === 'all' || (filter === 'domain') === !!s.strand);
  return (
    <>
      <section>
        <h4>Gimmick: {d.gimmick.name}</h4>
        <ul class="desc">{d.gimmick.desc.map((l) => <li>{l}</li>)}</ul>
      </section>
      <section class="sk-group">
        <div class="sk-head"><h4>Active skills</h4><span class="sk-note">Used in this order</span></div>
        {levels.active.map((_, i) => slot('active', i))}
      </section>
      <section class="sk-group">
        <h4>Passive skills</h4>
        {levels.passive.map((_, i) => slot('passive', i))}
      </section>
      <section class="sk-group">
        <h4>{selOpen ? 'Choose for' : 'Skills for'} {sel.kind} slot {sel.i + 1}</h4>
        {ro && <p class="sk-note">Skills can't be changed during a fight.</p>}
        <div class="sk-filter">
          {([['all', 'All'], ['domain', GODS[d.god].theme], ['class', 'Class']] as [Filter, string][]).map(([k, name]) => (
            <button key={k} class={filter === k ? 'on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{name}</button>
          ))}
        </div>
        {shown.map(card)}
      </section>
    </>
  );
}
