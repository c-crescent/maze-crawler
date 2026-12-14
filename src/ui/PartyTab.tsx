import { useState } from 'preact/hooks';
import { PACK_SIZE, scrapValue, type Game } from '../sim/game';
import { activePool, activeSlots, canEquip, def, heroBaseStats, maxHpOf, passivePool, passiveSlots } from '../sim/hero';
import { describeItem, type Item } from '../sim/items';
import { CLASSES } from '../content/classes';

const ATTRS = ['str', 'agi', 'int', 'vit'] as const;
const SLOTS = [['main', 'Main hand'], ['off', 'Offhand'], ['armor', 'Armor']] as const;

export function PartyTab({ g }: { g: Game }) {
  const ids = [...g.s.party, ...g.s.unlocked.filter((id) => !g.s.party.includes(id))];
  const [sel, setSel] = useState(ids[0]);
  const [msg, setMsg] = useState<string | null>(null);
  const id = ids.includes(sel) ? sel : ids[0];
  const h = g.s.heroes[id];
  const d = def(id);
  const ro = !g.canEdit();
  const s = heroBaseStats(h);
  const nA = activeSlots(g.s.level);
  const nP = passiveSlots(g.s.level);
  const say = (m: string | null) => setMsg(m);

  return (
    <div class="party-tab">
      {g.s.run && <div class="notice small">{ro ? 'A fight is on: you can look, but not change anything until it ends.' : 'The maze is paused while this tab is open.'}</div>}
      <div class="hero-pick">
        {ids.map((x) => <button class={x === id ? 'on' : ''} onClick={() => { setSel(x); say(null); }}>{g.heroName(x)}{g.s.party.includes(x) ? '' : ' (bench)'}</button>)}
      </div>
      {msg && <div class="notice warn small">{msg}</div>}

      <section>
        <h4>{d.name} <span class="muted">· {CLASSES[d.cls].name}, {cap(d.god)}</span></h4>
        <div class="kv">
          <span>HP {Math.ceil(h.hp)}/{maxHpOf(h)}</span>
          <span>Phys. power {Math.round(s.physPower)}</span>
          <span>Magic power {Math.round(s.magicPower)}</span>
          <span>Armor {Math.round(s.armor)}</span>
          <span>Evasion {Math.round(s.evasion)}</span>
          <span>Accuracy {Math.round(s.accuracy)}</span>
          <span>Crit {(s.crit * 100).toFixed(1)}%</span>
          <span>Ward {Math.round(s.wardMax)}</span>
          <span>Regen {(s.regen * 100).toFixed(1)}%</span>
        </div>
        <div class="attrs">
          {ATTRS.map((a) => <span><b>{a.toUpperCase()}</b> {h.attrs[a]}</span>)}
        </div>
        <label>Spend preset:{' '}
          <select value={h.preset} onChange={(e) => g.setPreset(id, (e.target as HTMLSelectElement).value as typeof ATTRS[number])}>
            {ATTRS.map((a) => <option value={a}>{a.toUpperCase()}</option>)}
          </select>
        </label>{' '}
        <label>Row:{' '}
          <select disabled={ro} value={h.row} onChange={(e) => g.setRow(id, (e.target as HTMLSelectElement).value as 'front' | 'back')}>
            <option value="front">Front</option><option value="back">Back</option>
          </select>
        </label>
      </section>

      <section>
        <h4>Gimmick: {d.gimmick.name}</h4>
        <ul class="desc">{d.gimmick.desc.map((l) => <li>{l}</li>)}</ul>
      </section>

      <section>
        <h4>Active skills <span class="muted">({nA} of 4 slots open; more at levels 5, 15, 30)</span></h4>
        {[0, 1, 2, 3].map((i) => (
          <SkillSelect locked={i >= nA} ro={ro} value={h.actives[i] ?? null} pool={activePool(id)}
            onChange={(v) => say(g.setSkill(id, 'active', i, v))} />
        ))}
        <h4>Passive skills <span class="muted">({nP} of 3 slots open; at levels 10, 20, 40)</span></h4>
        {[0, 1, 2].map((i) => (
          <SkillSelect locked={i >= nP} ro={ro} value={h.passives[i] ?? null} pool={passivePool(id)}
            onChange={(v) => say(g.setSkill(id, 'passive', i, v))} />
        ))}
      </section>

      <section>
        <h4>Gear</h4>
        {SLOTS.map(([slot, name]) => {
          const it = h.gear[slot];
          const options = g.s.pack.filter((p) => canEquip(h, p, slot) === null);
          return (
            <div class="gear-row">
              <div><b>{name}:</b> {it ? <>{it.name} <span class="muted">· {describeItem(it)}</span></> : <span class="muted">empty</span>}</div>
              {!ro && (
                <div class="gear-actions">
                  {it && <button onClick={() => say(g.unequip(id, slot))}>Unequip</button>}
                  {options.length > 0 && (
                    <select value="" onChange={(e) => say(g.equip(id, Number((e.target as HTMLSelectElement).value), slot))}>
                      <option value="">Equip from pack…</option>
                      {options.map((p) => <option value={p.id}>{p.name} · {describeItem(p)}</option>)}
                    </select>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section>
        <h4>Pack ({g.s.pack.length}/{PACK_SIZE})</h4>
        {g.s.pack.length === 0 && <div class="muted">Empty.</div>}
        {g.s.pack.map((p: Item) => (
          <div class="pack-row">
            <span>{p.name} <span class="muted">· {describeItem(p)}</span></span>
            <button class="quiet" onClick={() => g.discard(p.id)}>Salvage (+{scrapValue(p)} Scrap)</button>
          </div>
        ))}
      </section>
    </div>
  );
}

function SkillSelect({ locked, ro, value, pool, onChange }: {
  locked: boolean; ro: boolean; value: string | null;
  pool: { id: string; name: string; desc: string; cd?: number; strand?: string; map?: boolean }[];
  onChange: (v: string | null) => void;
}) {
  if (locked) return <div class="skill locked">Locked</div>;
  const cur = pool.find((p) => p.id === value);
  return (
    <div class="skill">
      <select disabled={ro} value={value ?? ''} onChange={(e) => onChange((e.target as HTMLSelectElement).value || null)}>
        <option value="">(empty)</option>
        {pool.map((p) => <option value={p.id}>{p.name}{p.cd ? ` (${p.cd} s)` : ''}{p.strand ? ` · ${p.strand}` : ' · class'}</option>)}
      </select>
      {cur && <div class="muted small">{cur.desc}</div>}
    </div>
  );
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
