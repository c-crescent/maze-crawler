import type { ComponentChildren } from 'preact';
import type { Battle, Unit } from '../sim/battle';
import type { Game } from '../sim/game';
import { maxHpOf, heroBaseStats } from '../sim/hero';

function Bar({ v, max, cls }: { v: number; max: number; cls: string }) {
  const p = max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0;
  return <div class={`bar ${cls}`}><div style={{ width: `${p}%` }} /></div>;
}

export function UnitCard({ b, u, name }: { b: Battle; u: Unit; name?: ComponentChildren }) {
  const max = b.maxHp(u);
  const ward = b.stat(u, 'wardMax');
  const statuses: string[] = [];
  if (u.stun > 0) statuses.push(`Stunned ${u.stun.toFixed(1)}s`);
  if (u.silence > 0) statuses.push(`Silenced ${u.silence.toFixed(1)}s`);
  for (const bf of u.buffs) if (bf.label) statuses.push(bf.label);
  for (const d of u.dots) statuses.push(d.label);
  if (u.res.hunger) statuses.push(`Hunger ${u.res.hunger}`);
  if (u.res.heat !== undefined && u.heroId === 'pistoleer') statuses.push(u.res.jam > 0 ? `JAMMED ${u.res.jam.toFixed(1)}s` : `Heat ${u.res.heat}/10 · Aim ${u.res.steady ?? 0}`);
  for (const k of ['wrath', 'chains', 'valor', 'purity']) if (u.res[k]) statuses.push(`${cap(k)} brand${u.res[k] > 1 ? ` ×${u.res[k]}` : ''}`);
  const hit = u.lastHit && b.time - u.lastHit.t < 0.8 ? u.lastHit : undefined;
  const skills = u.skills.filter((s) => s.def.cd);
  return (
    <div class={`card ${u.alive ? '' : 'dead'} ${u.boss ? 'boss' : ''} ${u.flags.has('elite') ? 'elite' : ''}`}>
      <div class="name">
        <span>{name ?? u.name}</span>
        <span class="row">{b.effectiveRow(u)}</span>
        {hit && <span class={`float ${hit.heal ? 'heal' : ''} ${hit.crit ? 'crit' : ''}`}>{hit.evaded ? 'miss' : `${hit.heal ? '+' : ''}${hit.dmg}${hit.crit ? '!' : ''}`}</span>}
      </div>
      <Bar v={u.hp} max={max} cls="hp" />
      <div class="nums">{Math.ceil(u.hp)}/{Math.round(max)}{u.ward > 0 && ward > 0 ? ` · ward ${Math.round(u.ward)}` : ''}</div>
      {u.ward > 0 && <Bar v={u.ward} max={Math.max(ward, u.ward)} cls="ward" />}
      {skills.length > 0 && (
        <div class="cds">
          {skills.map((s) => (
            <div class="cd" title={s.def.desc}>
              <span>{s.def.name}</span>
              <Bar v={(s.def.cd ?? 1) - s.cd} max={s.def.cd ?? 1} cls="cdbar" />
            </div>
          ))}
        </div>
      )}
      {statuses.length > 0 && <div class="status">{statuses.join(' · ')}</div>}
    </div>
  );
}

export function HeroCard({ g, id, name }: { g: Game; id: string; name?: ComponentChildren }) {
  const h = g.s.heroes[id];
  const max = maxHpOf(h);
  const s = heroBaseStats(h);
  return (
    <div class={`card ${h.hp <= 0 ? 'dead' : ''}`}>
      <div class="name"><span>{name ?? g.heroName(id)}</span><span class="row">{h.row}</span></div>
      <Bar v={h.hp} max={max} cls="hp" />
      <div class="nums">{Math.ceil(h.hp)}/{max}{s.wardMax ? ` · ward ${Math.round(s.wardMax)}` : ''}</div>
    </div>
  );
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
