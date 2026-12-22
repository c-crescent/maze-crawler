import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { FLASK, RAGE, SKILL } from '../data/numbers';
import { skillInfo, type SkillId } from '../data/skills';
import { suggest } from '../rules/autoplay';
import type { Fight, FightAction, FightEvent, Pack } from '../rules/fight';
import { Icon } from './icons';
import { TEST_TOOLS } from './testTools';

const n = (x: number) => Math.round(x).toLocaleString('en');
const RESISTS = [['primal', 'Primal'], ['devotion', 'Devotion'], ['umbra', 'Umbra'], ['machina', 'Machina']] as const;
const LANE_NAMES = ['Left', 'Middle', 'Right'];

function Bar({ value, max, kind, label, held = 0 }: { value: number; max: number; kind: string; label: string; held?: number }) {
  const w = (x: number) => `${max > 0 ? Math.max(0, Math.min(100, (x / max) * 100)) : 0}%`;
  return (
    <div class={`bar ${kind}`} role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={Math.round(max)}>
      <i style={{ width: w(value) }} />
      {held > 0 && <b style={{ width: w(held) }} />}
    </div>
  );
}

/** Damage and messages from the last action, added up per card. */
function Floats({ events, ids }: { events: FightEvent[]; ids: string[] }) {
  const mine = events.filter((e) => ids.includes(e.target));
  const out: { tone: string; text: string }[] = [];
  for (const tone of ['hit', 'crit', 'dot', 'hurt', 'heal'] as const) {
    const total = mine.filter((e) => e.tone === tone).reduce((a, e) => a + (parseFloat(e.text.replace('+', '')) || 0), 0);
    if (total) out.push({ tone, text: tone === 'heal' ? `+${n(total)}` : tone === 'crit' ? `${n(total)}!` : n(tone === 'hurt' ? total : Math.abs(total)) });
  }
  const words = new Map<string, number>();
  for (const e of mine) if (e.tone === 'info' && !/^[+-]?\d/.test(e.text)) words.set(e.text, (words.get(e.text) ?? 0) + 1);
  for (const [text, count] of words) out.push({ tone: 'info', text: count > 1 ? `${text} ×${count}` : text });
  return <div class="floats">{out.slice(0, 5).map((f, i) => <span key={i} class={f.tone} style={{ animationDelay: `${i * 90}ms` }}>{f.text}</span>)}</div>;
}

function intentText(f: Fight, p: Pack): string {
  if (p.members.every((m) => m.stunned)) return 'Stunned';
  if (p.intent.kind === 'approach') return 'Comes closer';
  const who = p.intent.target === 'totem' ? ' → totem' : '';
  const alive = p.members.filter((m) => !m.stunned).length;
  const each = f.estimate(p) / Math.max(1, alive);
  const amount = alive > 1 ? `${alive} × ${n(Math.max(1, each))}` : `~${n(each)}`;
  return `${p.intent.kind === 'big' ? 'Big hit' : p.ranged ? 'Shoot' : 'Attack'} ${amount}${who}`;
}

function PackCard({ f, p, selected, onPick }: { f: Fight; p: Pack; selected: boolean; onPick: () => void }) {
  const has = (t: (m: Pack['members'][number]) => boolean) => p.members.filter(t).length;
  const status = [
    [has((m) => m.bleeds.length > 0), 'Bleeding'], [has((m) => m.burns.length > 0), 'Burning'], [has((m) => m.debuffs.length > 0), 'Exsanguinate'],
    [has((m) => m.chill > 0), 'Chilled'], [has((m) => m.stunned), 'Stunned'],
  ].filter(([c]) => c) as [number, string][];
  const big = p.intent.kind === 'big';
  const single = p.rank === 'elite' || p.rank === 'boss';
  const at = Math.max(0, Math.round(p.nextAt - f.now));
  return (
    <button class={`pack ${p.type} ${p.rank} ${selected ? 'selected' : ''} ${big ? 'danger' : ''}`} onClick={onPick} aria-pressed={selected}>
      <span class="intent">{intentText(f, p)}</span>
      <span class="when">in {at}</span>
      <Icon name={p.icon} size={single ? 46 : 34} />
      <span class="name">{p.name}{p.members.length > 1 ? ` ×${p.members.length}` : ''}</span>
      <span class="members">
        {p.members.map((m) => <Bar key={m.id} value={m.life} max={m.maxLife} kind="foe" label={`${p.name} life`} />)}
      </span>
      {single && <span class="small">{n(p.members[0]!.life)} / {n(p.members[0]!.maxLife)}</span>}
      {status.map(([c, t]) => <span key={t} class="chip">{t}{p.members.length > 1 ? ` ${c}` : ''}</span>)}
      <Floats key={`f${f.actions.length}`} events={f.events} ids={[p.id, ...p.members.map((m) => m.id)]} />
    </button>
  );
}

export function FightScreen({ fight: f, onEnd, onQuit }: { fight: Fight; onEnd: () => void; onQuit: () => void }) {
  const [, redraw] = useState(0);
  const [target, setTarget] = useState<string | undefined>();
  const [front, setFront] = useState(true);
  const [showLog, setShowLog] = useState(false);
  const [auto, setAuto] = useState(false);
  const log = useRef<{ turn: number; text: string }[]>([]);

  const act = (a: FightAction) => {
    if (!f.act(a)) return;
    for (const e of f.events) log.current.unshift({ turn: e.turn + 1, text: e.log });
    log.current.length = Math.min(log.current.length, 80);
    redraw((x) => x + 1);
  };

  const s = f.setup;
  const chosen = f.packs.find((p) => p.id === target) ?? f.packs[0];
  const isTotem = skillInfo(s.main.skill).tags.includes('totem');
  const actions = useMemo(() => {
    const list: { key: string; label: string; icon: string; action: FightAction; skill?: SkillId; note?: string }[] = [
      { key: '1', label: skillInfo(s.main.skill).name, icon: skillInfo(s.main.skill).icon, skill: s.main.skill, action: { kind: 'main' } },
    ];
    s.secondary.forEach((x, index) => list.push({ key: String(index + 2), label: skillInfo(x.skill).name, icon: skillInfo(x.skill).icon, skill: x.skill, action: { kind: 'secondary', index } }));
    list.push({ key: String(s.secondary.length + 2), label: 'Attack', icon: 'sword', action: { kind: 'attack' } });
    return list;
  }, [f]);
  const withTarget = (a: FightAction): FightAction =>
    a.kind === 'main' ? { ...a, target: chosen?.id, ...(isTotem ? { front, lane: chosen?.lane ?? 1 } : {}) } : a.kind === 'secondary' || a.kind === 'attack' ? { ...a, target: chosen?.id } : a;

  // The results open shortly after the end; leaving the screen first cancels that.
  useEffect(() => {
    if (!f.outcome) return;
    const t = setTimeout(onEnd, 900);
    return () => clearTimeout(t);
  }, [f.outcome]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const hit = actions.find((a) => a.key === e.key);
      if (hit) act(withTarget(hit.action));
      else if (e.key === 'q') act({ kind: 'flask', which: 'life' });
      else if (e.key === 'e') act({ kind: 'flask', which: 'mana' });
      else if (e.key === 'a') act({ kind: 'advance', target: chosen?.id });
      else if (e.key === 'w') act({ kind: 'wait' });
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });
  useEffect(() => {
    if (!auto || f.outcome) return;
    const t = setTimeout(() => act(suggest(f)), 450);
    return () => clearTimeout(t);
  });

  const cost = (skill: SkillId | undefined, a: FightAction) => {
    if (!skill) return 'Free';
    if (skillInfo(skill).tags.includes('aura')) return f.auras[skill] ? 'On' : 'Off';
    const c = f.cost(a.kind === 'main' ? s.main : s.secondary[(a as { index: number }).index]!);
    return [c.mana ? `${n(c.mana)} mana` : '', c.life ? `${n(c.life)} life` : ''].filter(Boolean).join(', ') || 'Free';
  };
  const uses = (list: number[]) => list.reduce((a, c) => a + Math.floor(c / FLASK.perUse), 0);
  const buffs = [
    ...Object.entries(f.buffs).map(([k, t]) => `${skillInfo(k as SkillId).name} ${t}`),
    ...(f.steelskin > 0 ? [`Steelskin ${n(f.steelskin)}`] : []), ...(f.molten > 0 ? [`Molten Shell ${n(f.molten)}`] : []),
    ...(f.rage ? [`Rage ${f.rage}/${RAGE.max}`] : []), ...(f.zeal ? [`Zeal ${f.zeal}/${SKILL.smite.zealMax}`] : []),
    ...(f.lifesteal.length ? ['Lifesteal'] : []), ...(f.fistWindow > 0 && s.secondary.some((x) => x.skill === 'crushingFist') ? ['Crushing Fist ready'] : []),
  ];
  const reserved = { life: f.stats.maxLife - f.lifeCap, mana: f.stats.maxMana - f.manaCap };
  const canAdvance = f.blockedReason({ kind: 'advance' }) === null;
  const canWait = f.blockedReason({ kind: 'wait' }) === null;

  return (
    <main class="fight" key="fight">
      <ol class="timeline" aria-label="Who acts next">
        {f.forecast(8).map((t, i) => (
          <li key={i} class={`${t.who} ${chosen?.id === t.id ? 'selected' : ''}`} title={t.name}>
            <Icon name={t.icon} size={20} />
            <span>{i === 0 && t.who === 'you' ? 'now' : `+${Math.max(0, Math.round(t.at - f.now))}`}</span>
          </li>
        ))}
      </ol>

      <section class="lanes" aria-label="Enemies">
        {f.outcome && <p class="ending" role="status">{f.outcome === 'won' ? 'You won' : f.outcome === 'fled' ? 'You fled' : 'You died'}</p>}
        {[0, 1, 2].map((lane) => {
          const packs = f.packs.filter((p) => p.lane === lane).sort((a, b) => (b.ranged ? 3 : b.distance) - (a.ranged ? 3 : a.distance));
          return (
            <div class="lane" key={lane} aria-label={`${LANE_NAMES[lane]} lane`}>
              <div class="field">
                {packs.map((p) => (
                  <div key={p.id} class={`spot d${p.ranged ? (p.reached ? 0 : 'back') : p.distance}`}>
                    <PackCard f={f} p={p} selected={chosen?.id === p.id} onPick={() => setTarget(p.id)} />
                    <span class="range">{p.ranged ? (p.reached ? 'In reach' : 'Back') : p.distance === 0 ? 'Next to you' : `${p.distance} step${p.distance > 1 ? 's' : ''} away`}</span>
                  </div>
                ))}
              </div>
              {f.totems.filter((t) => t.lane === lane).map((t) => (
                <div key={t.id} class="totem">
                  <Icon name="totem" size={20} /> {t.turns} turn{t.turns === 1 ? '' : 's'}{t.front ? '' : ', behind'}
                  <Bar value={t.life} max={t.maxLife} kind="life" label="Totem life" />
                </div>
              ))}
            </div>
          );
        })}
      </section>

      {chosen && (
        <p class="defences">
          <b>{chosen.name}</b> armour {n(f.enemyArmour(chosen))}, resists {RESISTS.map(([t, name]) => `${name} ${n(f.enemyResist(chosen, t) * 100)}%`).join(', ')}
        </p>
      )}

      <section class="you" aria-label="You">
        <div class="stats">
          <div class="line"><span>Life</span><span>{n(f.life)} / {n(f.stats.maxLife)}</span></div>
          <Bar value={f.life} max={f.stats.maxLife} kind="life" label="Your life" held={reserved.life} />
          {f.stats.maxWard > 0 && <><div class="line"><span>Ward</span><span>{n(f.ward)} / {n(f.stats.maxWard)}</span></div><Bar value={f.ward} max={f.stats.maxWard} kind="ward" label="Your ward" /></>}
          {f.stats.maxMana > 0 && <><div class="line"><span>Mana</span><span>{n(f.mana)} / {n(f.manaCap)}{reserved.mana ? ` (${n(reserved.mana)} reserved)` : ''}</span></div><Bar value={f.mana} max={f.stats.maxMana} kind="mana" label="Your mana" held={reserved.mana} /></>}
          <div class="chips">{buffs.map((b) => <span key={b} class="chip">{b}</span>)}</div>
          <Floats key={`f${f.actions.length}`} events={f.events} ids={['you']} />
        </div>
        <div class="flasks">
          {(['life', 'mana'] as const).map((which) => {
            const why = f.blockedReason({ kind: 'flask', which });
            const list = which === 'life' ? f.lifeFlasks : f.manaFlasks;
            if (!list.length) return null;
            return (
              <button key={which} class={`flask ${which}`} disabled={!!why} title={why ?? `Restore ${which} (${which === 'life' ? 'Q' : 'E'})`} onClick={() => act({ kind: 'flask', which })}>
                <Icon name="flask" size={24} /><span>{uses(list)}</span><span class="sr">{which} flask uses</span>
              </button>
            );
          })}
        </div>
      </section>

      <section class="actions" aria-label="Actions">
        {actions.map((a) => {
          const action = withTarget(a.action);
          const why = f.blockedReason(action);
          const t = f.time(a.skill ?? 'attack');
          return (
            <button key={a.key} class={a.key === '1' ? 'primary' : ''} disabled={!!why} onClick={() => act(action)}>
              <Icon name={a.icon} size={26} />
              <span class="label">{a.label}</span>
              <span class="small">{why ?? `${cost(a.skill, a.action)} · ${t ? `${n(t)} time` : 'instant'}`}</span>
              <kbd>{a.key}</kbd>
            </button>
          );
        })}
        {canAdvance && <button onClick={() => act({ kind: 'advance', target: chosen?.id })}><Icon name="advance" size={26} /><span class="label">Advance</span><span class="small">Reach the {f.advanceTargets()[0]!.name} · 100 time</span><kbd>A</kbd></button>}
        {canWait && <button onClick={() => act({ kind: 'wait' })}><Icon name="wait" size={26} /><span class="label">Wait</span><span class="small">No enemy in reach</span><kbd>W</kbd></button>}
      </section>

      <div class="tools">
        {isTotem && <button onClick={() => setFront(!front)}>Totem {front ? 'in front' : 'behind'}</button>}
        {TEST_TOOLS && <button onClick={() => setAuto(!auto)} aria-pressed={auto}>{auto ? 'Stop auto' : 'Auto'}</button>}
        {TEST_TOOLS && <button onClick={onQuit}>Quit</button>}
        <button onClick={() => setShowLog(!showLog)} aria-expanded={showLog}>Log</button>
        {s.fight === 'normal' && <button onClick={() => act({ kind: 'flee' })}>Flee</button>}
      </div>
      {showLog && <ol class="log">{log.current.length ? log.current.map((l, i) => <li key={i}><span>{l.turn}</span>{l.text}</li>) : <li>Nothing has happened yet.</li>}</ol>}
    </main>
  );
}
