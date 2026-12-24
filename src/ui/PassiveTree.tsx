import { useState } from 'preact/hooks';
import type { GodId } from '../data/enemies';
import {
  aspectPoints, ASPECT_INFO, BRANCH_GROUPS, BRANCH_IDS, BRANCHES, branchPoints, branchShort, passive, PASSIVE_IDS, spent, subInfo, SUBS, subShort,
  type Allocation, type Branch, type BranchGroup, type PassiveId, type SubId,
} from '../data/passives';
import { Coin } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { CHOICE_KEYS } from './keys';

const ICONS: Record<Branch, string> = {
  attributes: 'you', life: 'blood', resistances: 'raincoat', mana: 'clarity', armour: 'body', evasion: 'smoke', ward: 'glass', block: 'shield',
  melee: 'sword', ranged: 'bow', oneHanded: 'dao', twoHanded: 'axe', dualWielding: 'dagger', crits: 'horns',
  spells: 'fireball', totems: 'totem', summons: 'skull', auras: 'aura', battlecries: 'cry', curses: 'mask', traps: 'grid',
  physical: 'hammer', primal: 'flame', devotion: 'daylight', machina: 'cog', umbra: 'moon',
  bleed: 'claw', burn: 'candles', poison: 'flask', chill: 'ice', shock: 'smite', stun: 'fist',
};
export const GOD_ICONS: Record<GodId, string> = { artio: 'bear', tvashtar: 'hammer' };
const GROUPS = Object.keys(BRANCH_GROUPS) as BranchGroup[];
const inBranch = (b: Branch) => PASSIVE_IDS.filter((id) => passive(id).branch === b);
const aspectNodes = (god: GodId) => PASSIVE_IDS.filter((id) => { const p = passive(id); return p.kind === 'aspect' && p.god === god; });
const points = (x: number) => `${x} point${x === 1 ? '' : 's'}`;
const nameOf = (id: string) => passive(id as PassiveId).name;

interface NodeProps { id: PassiveId; ranks: number;
  /** Without these the node can only be read. */
  canAdd?: (id: PassiveId) => boolean; canRemove?: (id: PassiveId) => boolean; onSet?: (id: PassiveId, ranks: number) => void; refund?: number;
  /** Where it is, in search results. */
  where?: string }
function Node({ id, ranks: r, canAdd, canRemove, onSet, refund, where }: NodeProps) {
  const p = passive(id);
  const needs = p.kind === 'rank' ? '' : p.kind === 'aspect' ? (p.requires ? `Needs ${p.requires.map(nameOf).join(' or ')}` : '') : `Needs ${Object.entries(p.needs).map(([k, v]) => `${v} free points in ${BRANCHES[k as Branch].name}`).join(' and ')}`;
  return (
    <div class={`node ${p.kind} ${r ? 'on' : ''}`}>
      {p.kind !== 'rank' && <Coin icon={p.god ? GOD_ICONS[p.god] : ICONS[p.branch!]} class={r ? 'on' : ''} />}
      <span class="grow"><b>{p.name}{p.kind === 'rank' && <output> {r}/{p.max}</output>}</b><span>{p.text}</span>
        {p.kind === 'rank' && <span class="ranks" aria-hidden="true">{Array.from({ length: p.max }, (_, i) => <i key={i} class={i < r ? 'on' : ''} />)}</span>}
        {(needs || where) && <span class="kind">{[where, needs].filter(Boolean).join('. ')}</span>}</span>
      {onSet && <span class="stepper">
        <button aria-label={`Take back a point from ${p.name}${refund ? ` for ${refund} Gold` : ''}`} disabled={!canRemove?.(id)} onClick={() => onSet(id, r - 1)}>−{refund && r > 0 && <span class="refund">{refund} Gold</span>}</button>
        <button aria-label={`Add a point to ${p.name}`} disabled={!canAdd?.(id)} onClick={() => onSet(id, r + 1)}>+</button>
      </span>}
    </div>
  );
}

/** One god's aspect: read-only at the shrine, with buttons once it's yours. */
export function AspectTree({ god, alloc = {}, ...rest }: { god: GodId; alloc?: Allocation } & Pick<NodeProps, 'canAdd' | 'canRemove' | 'onSet' | 'refund'>) {
  return <div class="card aspect-nodes">{aspectNodes(god).map((id) => <Node key={id} id={id} ranks={alloc[id] ?? 0} {...rest} />)}</div>;
}

type Props = { alloc: Allocation; level: number; canAdd: (id: PassiveId) => boolean; canRemove: (id: PassiveId) => boolean; onSet: (id: PassiveId, ranks: number) => void;
  /** Gold for taking back a point, where that costs any. */
  refund?: number;
  /** Your current god: their aspect gets its own tab. */
  god?: GodId | null; showAspect?: boolean };

export function PassiveTree({ alloc, level, god, showAspect, ...edit }: Props) {
  const hot = useHot();
  const [tab, setTab] = useState<'tree' | 'aspect'>('tree');
  const [group, setGroup] = useState<BranchGroup>('body');
  const [open, setOpen] = useState<Branch | null>(null);
  const [find, setFind] = useState('');
  const node = (id: PassiveId, where?: string) => <Node key={id} id={id} ranks={alloc[id] ?? 0} where={where} {...edit} />;
  const aspect = tab === 'aspect' && !!showAspect;
  const tabs = showAspect && (
    <div class="switch tree-tabs" role="group" aria-label="Show"><button aria-pressed={!aspect} onClick={() => setTab('tree')}>Passive tree</button><button aria-pressed={aspect} onClick={() => setTab('aspect')}>{god ? ASPECT_INFO[god].name : 'Aspect'}</button></div>
  );
  if (aspect) {
    return (
      <div class="tree">{tabs}
        {god ? <><p>{spent(alloc).aspect} of {points(aspectPoints(level))} spent. You get one at level 55, 60, 65 and 70.</p><AspectTree god={god} alloc={alloc} {...edit} /></>
          : <p class="card">You have no god yet. Win a trial at the shrines by the entrance, and its aspect opens here.</p>}
      </div>
    );
  }

  const q = find.trim().toLowerCase();
  const found = q ? PASSIVE_IDS.filter((id) => { const p = passive(id); return p.branch && `${p.name} ${p.text} ${BRANCHES[p.branch].name} ${p.sub ? subInfo(p.sub).name : ''}`.toLowerCase().includes(q); }) : [];
  const search = <input class="find" type="search" aria-label="Search passives" placeholder="Search passives" value={find} onInput={(e) => setFind(e.currentTarget.value)} />;
  if (q) return <div class="tree">{tabs}{search}<section class="card rank-nodes" aria-label="Found">{found.map((id) => node(id, BRANCHES[passive(id).branch!].name))}{!found.length && <p class="none-found">Nothing has these words.</p>}</section></div>;

  if (open) {
    const all = inBranch(open);
    const trunk = all.filter((id) => { const p = passive(id); return p.kind === 'rank' && !p.sub; });
    const subs = (Object.keys(SUBS) as SubId[]).filter((s) => subInfo(s).branch === open);
    const big = all.filter((id) => passive(id).kind !== 'rank');
    const short = branchShort(alloc, open, level);
    return (
      <div class="tree">{tabs}
        <header class="branch-head"><button {...hot('back')} onClick={() => setOpen(null)}>All branches<Kbd id="back" /></button><Coin icon={ICONS[open]} class={branchPoints(alloc, open) ? 'on' : ''} /><h2>{BRANCHES[open].name}</h2><b class="pill">{points(branchPoints(alloc, open))}</b></header>
        {short > 0 && <p class="problems">Opens after {short} more point{short === 1 ? '' : 's'} in branches that open earlier, or at level 50.</p>}
        {!all.length ? <p class="card">Empty for now. It fills up when its skills arrive.</p> : <div class="branch">
          <section class="card rank-nodes" aria-label={BRANCHES[open].name}>{trunk.map((id) => node(id))}</section>
          {subs.map((s) => {
            const left = subShort(alloc, s);
            const own = all.filter((id) => { const p = passive(id); return p.kind === 'rank' && p.sub === s; });
            return <section key={s} class={`sub ${left ? 'closed' : ''}`}><h3>{subInfo(s).name}{left > 0 && <span>after {left} more here</span>}</h3><div class="card rank-nodes">{own.map((id) => node(id))}</div></section>;
          })}
          {big.length > 0 && <section class="big-nodes"><h3>Bigger choices</h3><div class="card">{big.map((id) => node(id, passive(id).kind === 'keystone' ? 'Keystone' : ''))}</div></section>}
        </div>}
      </div>
    );
  }

  return (
    <div class="tree">{tabs}{search}
      <div class="tabs groups" role="group" aria-label="Groups of branches">{GROUPS.map((x, i) => <button key={x} {...hot(CHOICE_KEYS[i])} aria-pressed={x === group} onClick={() => setGroup(x)}>{BRANCH_GROUPS[x]}</button>)}</div>
      <div class="branch-groups">{GROUPS.map((x) => (
        <section key={x} class={x === group ? '' : 'other'}><h2>{BRANCH_GROUPS[x]}</h2>
          {BRANCH_IDS.filter((b) => BRANCHES[b].group === x).map((b) => {
            const short = branchShort(alloc, b, level);
            const used = branchPoints(alloc, b);
            const empty = !inBranch(b).length;
            return <button key={b} class={`branch-card ${used ? 'on' : ''} ${short || empty ? 'closed' : ''}`} onClick={() => { setOpen(b); scrollTo(0, 0); }}><Icon name={ICONS[b]} size={24} /><b>{BRANCHES[b].name}</b><span>{empty ? 'Empty for now' : short ? `Opens in ${points(short)}` : used ? points(used) : ''}</span></button>;
          })}
        </section>
      ))}</div>
    </div>
  );
}
