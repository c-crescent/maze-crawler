import { useState } from 'preact/hooks';
import { BRANCHES, passive, PASSIVE_IDS, type Allocation, type Branch, type PassiveId } from '../data/passives';
import { Coin } from './common';
import { Kbd, useHot } from './hotkeys';
import { CHOICE_KEYS } from './keys';

const ICONS: Record<Branch, string> = { attributes: 'you', melee: 'sword', defences: 'shield', battlecry: 'cry', oneHanded: 'dao', twoHanded: 'axe', primal: 'flame', ravager: 'claw' };
type Props = { alloc: Allocation; ravager: boolean; canAdd: (id: PassiveId) => boolean; canRemove: (id: PassiveId) => boolean; onSet: (id: PassiveId, ranks: number) => void;
  /** Gold for taking back a point, where that costs any. */
  refund?: number };

export function PassiveTree({ alloc, ravager, canAdd, canRemove, onSet, refund }: Props) {
  const hot = useHot();
  const [open, setOpen] = useState<Branch>('attributes');
  const branches = (Object.keys(BRANCHES) as Branch[]).filter((b) => b !== 'ravager' || ravager);
  const branch = branches.includes(open) ? open : branches[0]!;
  const inBranch = (b: Branch) => PASSIVE_IDS.filter((id) => passive(id).branch === b);
  const ranks = inBranch(branch).filter((id) => passive(id).kind === 'rank');
  const big = inBranch(branch).filter((id) => passive(id).kind !== 'rank');
  const node = (id: PassiveId) => {
    const p = passive(id);
    const r = alloc[id] ?? 0;
    const needs = p.kind === 'rank' ? '' : p.kind === 'ravager' ? (p.requires ? `Needs ${passive(p.requires as PassiveId).name}` : '') : `Needs ${Object.entries(p.needs).map(([k, v]) => `${v} free points in ${BRANCHES[k as Branch]}`).join(' and ')}`;
    return (
      <div key={id} class={`node ${p.kind} ${r ? 'on' : ''}`}>
        {p.kind !== 'rank' && <Coin icon={ICONS[p.branch]} class={r ? 'on' : ''} />}
        <span class="grow"><b>{p.name}{p.kind === 'rank' && <output> {r}/{p.max}</output>}</b><span>{p.text}</span>
          {p.kind === 'rank' && <span class="ranks" aria-hidden="true">{Array.from({ length: p.max }, (_, i) => <i key={i} class={i < r ? 'on' : ''} />)}</span>}
          {needs && <span class="kind">{needs}</span>}</span>
        <span class="stepper">
          <button aria-label={`Take back a point from ${p.name}${refund ? ` for ${refund} Gold` : ''}`} disabled={!canRemove(id)} onClick={() => onSet(id, r - 1)}>−{refund && r > 0 && <span class="refund">{refund} Gold</span>}</button>
          <button aria-label={`Add a point to ${p.name}`} disabled={!canAdd(id)} onClick={() => onSet(id, r + 1)}>+</button>
        </span>
      </div>
    );
  };
  return (
    <div class="tree">
      <div class="tabs" role="group" aria-label="Branches">
        {branches.map((b, i) => <button key={b} {...hot(CHOICE_KEYS[i])} aria-pressed={b === branch} onClick={() => setOpen(b)}><Kbd id={CHOICE_KEYS[i]} />{BRANCHES[b]}<span>{inBranch(b).reduce((a, id) => a + (alloc[id] ?? 0), 0)}</span></button>)}
      </div>
      {ranks.length > 0 && <section class="card rank-nodes" aria-label={BRANCHES[branch]}>{ranks.map(node)}</section>}
      {big.length > 0 && <section class="big-nodes"><h2>Bigger choices</h2><div class="card">{big.map(node)}</div></section>}
    </div>
  );
}
