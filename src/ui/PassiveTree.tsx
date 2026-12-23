import { BRANCHES, passive, PASSIVE_IDS, type Allocation, type Branch, type PassiveId } from '../data/passives';

export function PassiveTree({ alloc, ravager, canAdd, canRemove, onSet }: { alloc: Allocation; ravager: boolean; canAdd: (id: PassiveId) => boolean; canRemove: (id: PassiveId) => boolean; onSet: (id: PassiveId, ranks: number) => void }) {
  return (
    <>
      {(Object.keys(BRANCHES) as Branch[]).filter((b) => b !== 'ravager' || ravager).map((b) => (
        <section key={b} class="branch">
          <h2>{BRANCHES[b]}</h2>
          {PASSIVE_IDS.filter((id) => passive(id).branch === b).map((id) => {
            const p = passive(id);
            const r = alloc[id] ?? 0;
            const needs = p.kind === 'rank' ? '' : p.kind === 'ravager' ? (p.requires ? ` Needs ${passive(p.requires as PassiveId).name}.` : '') : ` Needs ${Object.entries(p.needs).map(([k, v]) => `${v} free points in ${BRANCHES[k as Branch]}`).join(' and ')}.`;
            return (
              <div key={id} class={`node ${p.kind} ${r ? 'on' : ''}`}>
                <span><b>{p.name}</b><span class="small">{p.text}.{needs}</span></span>
                <span class="stepper">
                  <button aria-label={`Remove a point from ${p.name}`} disabled={!canRemove(id)} onClick={() => onSet(id, r - 1)}>−</button>
                  <output>{r}{p.kind === 'rank' ? `/${p.max}` : ''}</output>
                  <button aria-label={`Add a point to ${p.name}`} disabled={!canAdd(id)} onClick={() => onSet(id, r + 1)}>+</button>
                </span>
              </div>
            );
          })}
        </section>
      ))}
    </>
  );
}
