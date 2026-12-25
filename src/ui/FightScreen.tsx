import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SHRINES } from '../data/events';
import { FLASKS } from '../data/flasks';
import { RAGE, SKILL } from '../data/numbers';
import { skillInfo, tagsOf, type SkillId } from '../data/skills';
import type { Slot } from '../data/builds';
import { suggest } from '../rules/autoplay';
import type { Fight, FightAction, Pack } from '../rules/fight';
import { bonusName, flaskAffixLines, flaskText, shownBonuses } from '../rules/flasks';
import { flaskName, usesLeft } from '../rules/items';
import { BOSS_RULES, HEART, MOVE, MOVES, RULE, type Boss } from '../data/enemies';
import { Bar, Fit, Meter, n, Panel, SureButton, Willow } from './common';
import { Icon } from './icons';
import { Kbd, useHot } from './hotkeys';
import { FLASK_KEYS, type KeyId } from './keys';
import { usePlayback } from './playback';
import { TEST_TOOLS } from './testTools';

const RESISTS = [['primal', 'Primal'], ['devotion', 'Devotion'], ['umbra', 'Umbra'], ['machina', 'Machina']] as const;
const LANE_NAMES = ['Left', 'Middle', 'Right'];

function intentText(f: Fight, p: Pack): string {
  if (p.members.every((m) => m.stunned)) return 'Stunned';
  if (p.intent.hidden) return '?';
  if (p.intent.kind === 'approach') return 'Comes closer';
  if (p.intent.kind === 'guard') return `Guard: ${MOVE.guard * 100}% less damage`;
  if (p.intent.kind === 'ward') return 'Ward for all';
  if (p.intent.kind === 'mend') return 'Mend';
  if (p.intent.kind === 'heal') return `Heals its side ${MOVE.heal * 100}%`;
  if (p.intent.kind === 'summon') return 'Call for help';
  const who = p.intent.target === 'totem' ? ' → totem' : '';
  const alive = p.members.filter((m) => !m.stunned).length;
  const { hits, label } = MOVES[p.intent.kind];
  const count = alive * hits;
  const each = f.estimate(p) / Math.max(1, count);
  const amount = count > 1 ? `${count} × ${n(Math.max(1, each))}` : `~${n(each)}`;
  const verb = p.intent.kind === 'attack' ? (p.enemy.spell ? 'Cast' : p.ranged ? 'Shoot' : 'Attack') : label;
  return `${verb} ${amount}${who}`;
}

function PackCard({ f, now, p, selected, gone, hotkeys, onPick }: { f: Fight; now: number; p: Pack; selected: boolean; gone: boolean; hotkeys: KeyId[]; onPick: () => void }) {
  const hot = useHot();
  const has = (t: (m: Pack['members'][number]) => boolean) => p.members.filter(t).length;
  const status = [
    [has((m) => m.bleeds.length > 0), 'Bleeding'], [has((m) => m.burns.length > 0), 'Burning'], [has((m) => m.debuffs.length > 0), 'Exsanguinate'],
    [has((m) => m.chill > 0), 'Chilled'], [has((m) => m.stunned), 'Stunned'], [has((m) => !!m.shock), 'Shocked'], [p.guarding ? 1 : 0, 'Guarding'],
  ].filter(([c]) => c) as [number, string][];
  const ward = p.members.reduce((a, m) => a + m.ward, 0);
  const big = p.intent.kind === 'big' && !p.intent.hidden;
  const single = p.rank === 'elite' || p.rank === 'boss';
  const at = Math.max(0, Math.round(p.nextAt - now));
  return (
    <button data-id={p.id} {...hot(...hotkeys)} disabled={gone} class={`pack ${p.type} ${p.rank} ${selected ? 'selected' : ''} ${big ? 'danger' : ''} ${gone ? 'gone' : ''}`} onClick={onPick} aria-pressed={selected}>
      <span class="intent">{intentText(f, p)}</span>
      <span class="when">in {at}</span>
      <Icon name={p.icon} size={single ? 60 : 46} />
      <span class="name">{p.name}{p.members.length > 1 ? ` ×${p.members.length}` : ''}</span>
      <span class="members">
        {p.members.map((m) => <Bar key={m.id} marks={p.heart ? [1 / 3, 2 / 3] : undefined} value={m.life} max={m.maxLife} kind="foe" label={`${p.name} life`} />)}
      </span>
      {single && <span class="life-text">{n(p.members[0]!.life)} / {n(p.members[0]!.maxLife)}</span>}
      {ward >= 1 && <span class="chip">Ward {n(ward)}</span>}
      {status.map(([c, t]) => <span key={t} class="chip">{t}{p.members.length > 1 ? ` ${c}` : ''}</span>)}
      {hotkeys.length > 0 && <span class="pick-keys">{hotkeys.map((id) => <Kbd key={id} id={id} />)}</span>}
    </button>
  );
}

/** `shrineLeft`: how many fights the Shrine bonus still lasts, this one included. */
/** Every resistance, with the one most of them share said once, first. */
function resistText(resists: number[]) {
  const all = resists.map((x) => n(x * 100));
  const usual = all.find((x) => all.filter((y) => y === x).length > 2);
  const own = RESISTS.map(([, name], i) => [name, all[i]!] as const).filter(([, x]) => x !== usual).map(([name, x]) => `${name} ${x}%`);
  return `resists ${[...(usual === undefined ? [] : [`${usual}%`]), ...own].join(', ')}`;
}

/** What a boss's rule has come to by now. */
function ruleNow(p: Pack): string {
  switch ((p.enemy as Boss).rule) {
    case 'fury': return p.fury > 0 ? ` Now ${n(p.fury * 100)}%.` : '';
    case 'pressure': return p.bigs > 0 ? ` Now ${Math.min(RULE.pressureMax, p.bigs) * RULE.pressure * 100}%.` : '';
    case 'rewind': return p.rewound ? ' It has.' : '';
    case 'packed': return ` ${p.flasks} left.`;
    case 'redrawn': return p.drawn ? ` Now: ${p.drawn[0]!.toUpperCase()}${p.drawn.slice(1)}.` : '';
    default: return '';
  }
}

export function FightScreen({ fight: f, title, place, shrineLeft = 1, phasesSeen = 0, onAct, onEnd, onQuit }: { fight: Fight; title?: string; place?: string; shrineLeft?: number; /** Phases of the heart met on earlier attempts. */ phasesSeen?: number; onAct?: () => void; onEnd: () => void; onQuit?: () => void }) {
  const hot = useHot();
  const [, redraw] = useState(0);
  const [target, setTarget] = useState<string | undefined>();
  const [front, setFront] = useState(true);
  const [showLog, setShowLog] = useState(false);
  const [auto, setAuto] = useState(false);
  const log = useRef<{ turn: number; text: string }[]>([]);

  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { shown, floats, playing, skip, play } = usePlayback(f, root, canvas);
  /** What's on the screen: the fight as it is, or a moment of the turn that's still playing. */
  const v = shown ?? f;

  // Acting while a turn plays skips the rest of it.
  const act = (a: FightAction) => {
    if (f.blockedReason(a)) return;
    skip();
    const before = f.look();
    f.act(a);
    play(before, `[data-act="${a.kind === 'secondary' ? `second${a.index}` : a.kind === 'flask' ? `flask${a.slot}` : a.kind}"]`);
    for (const e of f.events) if (e.log) log.current.unshift({ turn: e.turn + 1, text: e.log });
    log.current.length = Math.min(log.current.length, 80);
    onAct?.();
    redraw((x) => x + 1);
  };

  const s = f.setup;
  const chosen = f.packs.find((p) => p.id === target) ?? f.packs[0];
  /** Packs from left to right, as on the screen; the arrow keys pick the one beside your target. */
  const inOrder = (packs: Pack[], lane: number) => packs.filter((p) => p.lane === lane).sort((a, b) => (b.ranged ? 3 : b.distance) - (a.ranged ? 3 : a.distance));
  const row = [0, 1, 2].flatMap((lane) => inOrder(f.packs, lane));
  const beside = (step: number) => (row.length > 1 && chosen ? row[(row.indexOf(chosen) + step + row.length) % row.length]!.id : null);
  const placesTotem = (x: Slot | null | undefined) => !!x && tagsOf(x.skill, x.supports).includes('totem');
  const isTotem = f.slots.some(placesTotem);
  const actions = useMemo(() => {
    const list: { key: KeyId; label: string; icon: string; action: FightAction; skill?: SkillId }[] = [];
    if (s.main) list.push({ key: 'main', label: skillInfo(s.main.skill).name, icon: skillInfo(s.main.skill).icon, skill: s.main.skill, action: { kind: 'main' } });
    s.secondary.forEach((x, index) => list.push({ key: (x.place ?? index + 1) === 2 ? 'second2' : 'second1', label: skillInfo(x.skill).name, icon: skillInfo(x.skill).icon, skill: x.skill, action: { kind: 'secondary', index } }));
    list.push({ key: 'attack', label: 'Attack', icon: 'sword', action: { kind: 'attack' } });
    return list;
  }, [f]);
  const withTarget = (a: FightAction): FightAction => {
    if (a.kind === 'attack') return { ...a, target: chosen?.id };
    if (a.kind !== 'main' && a.kind !== 'secondary') return a;
    return { ...a, target: chosen?.id, ...(placesTotem(a.kind === 'main' ? s.main : s.secondary[a.index]) ? { front, lane: chosen?.lane ?? 1 } : {}) };
  };

  // The results open shortly after the end; leaving the screen first cancels that.
  useEffect(() => {
    if (!f.outcome || playing) return;
    const t = setTimeout(onEnd, 900);
    return () => clearTimeout(t);
  }, [f.outcome, playing]);
  useEffect(() => {
    if (!auto || f.outcome || playing) return;
    const t = setTimeout(() => act(suggest(f)), 450);
    return () => clearTimeout(t);
  });

  const cost = (skill: SkillId | undefined, a: FightAction) => {
    if (!skill) return 'Free';
    if (skillInfo(skill).tags.includes('aura')) return f.auras[skill] ? 'On' : 'Off';
    const c = f.cost(a.kind === 'main' ? s.main! : s.secondary[(a as { index: number }).index]!);
    return [c.mana ? `${n(c.mana)} mana` : '', c.life ? `${n(c.life)} life` : ''].filter(Boolean).join(', ') || 'Free';
  };
  const buffs = [
    ...Object.entries(f.buffs).map(([k, t]) => `${skillInfo(k as SkillId).name}${Number.isFinite(t) ? ` ${t}` : ''}`),
    ...(f.steelskin > 0 ? [`Steelskin ${n(f.steelskin)}`] : []), ...(f.molten > 0 ? [`Molten Shell ${n(f.molten)}`] : []),
    ...(f.rage ? [`Rage ${f.rage}/${RAGE.max}`] : []), ...(f.zeal ? [`Zeal ${f.zeal}/${SKILL.smite.zealMax}`] : []),
    ...(f.surge > 0 ? [`Arcane Surge ${f.surge}`] : []), ...(f.lifesteal.length ? ['Lifesteal'] : []), ...(f.fistWindow > 0 && f.slots.some((x) => x.skill === 'crushingFist') ? ['Crushing Fist ready'] : []),
    ...shownBonuses(f.bonuses).map((b) => `${bonusName(b)} ${b.turns}`),
    ...(s.shrine ? [`${SHRINES[s.shrine].text}: ${shrineLeft > 1 ? `${shrineLeft} fights` : 'this fight'}`] : []),
  ];
  const a = f.ailments;
  const ailments = [
    ...(a.bleeds.length ? ['Bleeding'] : []), ...(a.burns.length ? ['Burning'] : []), ...(a.poisons.length ? [`Poison ${a.poisons.length}`] : []), ...(a.chill ? [`Chilled ${a.chill}`] : []),
    ...(a.shock ? [`Shocked: ${n(a.shock.size * 100)}% more damage taken`] : []), ...(a.dread.length ? [`Dread ${a.dread.length}`] : []),
  ];
  const boss = f.packs.find((p) => p.rank === 'boss');
  const lastBoss = useRef(boss);
  if (boss) lastBoss.current = boss;
  const ruled = boss ?? lastBoss.current;
  const ruleId = ruled && (ruled.enemy as Boss).rule;
  const rule = ruleId ? BOSS_RULES[ruleId] : null;
  const seen = Math.max(phasesSeen, f.phasesMet);
  /** The heart's phase changes come with a new line. */
  const phase = useRef({ now: 0, turn: 0 });
  if (ruled && ruled.phase !== phase.current.now) phase.current = { now: ruled.phase, turn: f.tally.turns };
  /** After the last enemy falls, its line keeps its room. */
  const last = useRef(chosen);
  if (chosen) last.current = chosen;
  const foe = chosen ?? last.current;
  const resists = foe ? RESISTS.map(([t]) => f.enemyResist(foe, t)) : [];
  const allSame = resists.every((r) => Math.round(r * 100) === Math.round(resists[0]! * 100));
  const reserved = { life: f.stats.maxLife - f.lifeCap, mana: f.stats.maxMana - f.manaCap };
  const canAdvance = f.blockedReason({ kind: 'advance' }) === null;
  const canWait = f.blockedReason({ kind: 'wait' }) === null;

  const discs = [
    ...actions.map((a) => {
      const action = withTarget(a.action);
      const t = f.time(a.skill ?? 'attack');
      return { key: a.key, act: a.action.kind === 'secondary' ? `second${a.action.index}` : a.action.kind, label: a.label, icon: a.icon, why: f.blockedReason(action), lines: [cost(a.skill, a.action), t ? `${n(t)} time` : 'Instant'], do: () => act(action) };
    }),
    // Always in their places, so the other buttons keep theirs.
    ...[{ key: 'advance' as const, act: 'advance', label: 'Advance', icon: 'advance', why: canAdvance ? null : 'No one far', lines: ['To the back', '100 time'], do: () => act({ kind: 'advance', target: chosen?.id }) },
    { key: 'wait' as const, act: 'wait', label: 'Wait', icon: 'wait', why: canWait ? null : 'Enemies near', lines: ['No one near', '100 time'], do: () => act({ kind: 'wait' }) }],
  ];
  const disc = (x: (typeof discs)[number], i: number, count: number) => {
    // On a phone the others arc above the main button; on desktop they fan out on both sides of it.
    const half = Math.ceil(count / 2);
    const side = i < half ? i - half : i - half + 1;
    return (
      <button key={x.key} {...hot(x.key)} data-act={x.act} class={`disc ${count ? '' : 'main'}`} style={count ? { '--n': count, '--i': i - (count - 1) / 2, '--drop': Math.floor(Math.abs(i - (count - 1) / 2)), '--half': half, '--side': side, '--out': Math.abs(side) - 1, '--way': Math.sign(side) } : undefined} disabled={!!x.why} onClick={x.do}>
        <Icon name={x.icon} size={count ? 22 : 38} /><span class={`label ${/\S{12}/.test(x.label) ? 'tight' : ''}`}>{x.label}</span>
        {x.why ? <span class="line2">{x.why}</span> : x.lines.map((l) => <span key={l} class="line2">{l}</span>)}
        <Kbd id={x.key} />
      </button>
    );
  };
  const flask = (slot: number) => {
    const x = f.flasks[slot]!;
    const why = f.blockedReason({ kind: 'flask', slot });
    const left = usesLeft(x);
    const { group, icon } = FLASKS[x.flask];
    const on = f.bonuses.some((b) => b.flask === x.id);
    return (
      <button key={x.id} class={`flask ${group} ${on ? 'on' : ''}`} data-act={`flask${slot}`} disabled={!!why} {...hot(FLASK_KEYS[slot])} title={[flaskName(x), flaskText(x), ...flaskAffixLines(x), why ?? ''].filter(Boolean).join('\n')}
        aria-label={`${flaskName(x)}, ${left} use${left === 1 ? '' : 's'} left`} onClick={() => act({ kind: 'flask', slot })}>
        <Icon name={icon} size={24} /><span>{left}</span><Kbd id={FLASK_KEYS[slot]} />
      </button>
    );
  };

  return (
    <main class="fight" key="fight" ref={root}>
      <header class="fight-title"><h1>{title ?? `Floor ${s.floor}`}</h1>{place && <p>{place}</p>}</header>
      <ol class="timeline" aria-label="Who acts next">
        {f.forecast(8).map((t, i) => (
          <li key={i} class={`${t.who} ${chosen?.id === t.id ? 'selected' : ''}`} title={t.name}>
            <Icon name={t.icon} size={20} />
            <span>{i === 0 && t.who === 'you' ? 'now' : `+${Math.max(0, Math.round(t.at - f.now))}`}</span>
          </li>
        ))}
      </ol>

      {boss && <p class={`speech ${f.tally.turns === phase.current.turn ? '' : 'spare'}`}><b>{boss.name}</b> “{(boss.enemy as Boss).line}”</p>}

      {rule && ruled && <p class="rule"><b>{rule.name}:</b> {rule.text}{ruleNow(ruled)}{ruled.heart && <span class="phases"> {HEART.map((x, i) => <span key={i} class={i === ruled.phase ? 'now' : i < ruled.phase ? 'done' : ''}>{i + 1}. {i < seen ? BOSS_RULES[x.rule!].name : '?'}</span>)}</span>}</p>}

      <section class="lanes fold" aria-label="Enemies">
        {[0, 1, 2].map((lane) => {
          const packs = inOrder(v.packs, lane);
          return (
            <Panel key={lane} label={`${LANE_NAMES[lane]} lane`}>
              <Willow />
              <div class={`field ${packs.length > 1 ? 'crowded' : ''}`}>
                {packs.map((p) => (
                  <div key={p.id} class={`spot d${p.ranged ? (p.reached ? 0 : 'back') : p.distance}`}>
                    <PackCard f={f} now={v.now} p={p} gone={!!shown?.gone.has(p.id)} selected={chosen?.id === p.id} hotkeys={[...(beside(-1) === p.id ? ['prevTarget' as const] : []), ...(beside(1) === p.id ? ['nextTarget' as const] : [])]} onPick={() => setTarget(p.id)} />
                    <span class="range">{p.ranged ? (p.reached ? 'In reach' : 'Back') : p.distance === 0 ? 'Next to you' : `${p.distance} step${p.distance > 1 ? 's' : ''} away`}</span>
                  </div>
                ))}
              </div>
              {[v.totems.filter((t) => t.lane === lane)].filter((t) => t.length).map((standing) => {
                const turns = Math.min(...standing.map((t) => t.turns));
                return (
                  <div key="totems" data-ids={standing.map((t) => t.id).join(' ')} class="totem">
                    <Icon name={skillInfo(standing[0]!.skill).tags.includes('totem') ? skillInfo(standing[0]!.skill).icon : 'totem'} size={20} /> {standing.length > 1 ? `×${standing.length}, ` : ''}{turns} turn{turns === 1 ? '' : 's'}{standing.every((t) => t.front) ? '' : standing.some((t) => t.front) ? ', one behind' : ', behind'}
                    <Bar value={standing.reduce((a, t) => a + t.life, 0)} max={standing.reduce((a, t) => a + t.maxLife, 0)} kind="life" label="Totem life" />
                  </div>
                );
              })}
            </Panel>
          );
        })}
      </section>
      {f.outcome && !playing && <p class="ending" role="status">{f.outcome === 'won' ? 'You won' : f.outcome === 'fled' ? 'You fled' : 'You died'}</p>}
      {showLog && <ol class="log">{log.current.length ? log.current.map((l, i) => <li key={i}><span>{l.turn}</span>{l.text}</li>) : <li>Nothing has happened yet.</li>}</ol>}

      {foe && (
        <p class={`defences ${chosen ? '' : 'spare'}`}>
          <b>{foe.name}</b> armour {n(f.enemyArmour(foe))}, {allSame ? `all resists ${n(resists[0]! * 100)}%` : resistText(resists)}
        </p>
      )}

      <section class="life-side" aria-label="You">
        <Meter name="Life" text={`${n(v.life)} / ${n(f.stats.maxLife)}`} value={v.life} max={f.stats.maxLife} kind="life" label="Your life" held={reserved.life} />
        {v.maxWard > 0 && <Meter name="Ward" text={`${n(v.ward)} / ${n(v.maxWard)}`} value={v.ward} max={v.maxWard} kind="ward" label="Your ward" />}
      </section>
      <section class="mana-side" aria-label="Mana">
        {f.stats.maxMana > 0 && <Meter name="Mana" text={`${n(v.mana)} / ${n(f.manaCap)}`} value={v.mana} max={f.stats.maxMana} kind="mana" label={reserved.mana ? `Your mana, ${n(reserved.mana)} reserved` : 'Your mana'} held={reserved.mana} />}
      </section>
      <div class="chips">
        {isTotem && <button class="small-button" {...hot('totem')} onClick={() => setFront(!front)}>Totem {front ? 'in front' : 'behind'}<Kbd id="totem" /></button>}
        {buffs.map((b) => <span key={b} class="chip">{b}</span>)}{ailments.map((b) => <span key={b} class="chip bad">{b}</span>)}
      </div>

      <section class="fan" aria-label="Actions">
        {discs[0] && disc(discs[0], 0, 0)}
        {discs.slice(1).map((x, i, all) => disc(x, i, all.length))}
      </section>
      <section class="flasks" aria-label="Flasks">{f.flasks.map((_, i) => flask(i))}</section>
      <div class="tools left">
        <button class="link" {...hot('log')} onClick={() => setShowLog(!showLog)} aria-expanded={showLog}><Fit now={showLog ? 1 : 0} all={['Log', 'Hide log']} /><Kbd id="log" /></button>
        {TEST_TOOLS && <button class="link" onClick={() => setAuto(!auto)} aria-pressed={auto}><Fit now={auto ? 1 : 0} all={['Auto', 'Stop']} /></button>}
      </div>
      <div class="tools right">
        {TEST_TOOLS && onQuit && <button class="link" onClick={onQuit}>Quit</button>}
        {(f.canFlee || s.trial) && <SureButton class="link" hotkey="flee" sure={s.trial ? 'Leave? It counts as a loss.' : 'End the delve?'} onClick={() => act({ kind: 'flee' })}>{s.trial ? 'Leave' : 'Flee'}</SureButton>}
      </div>
      <canvas class="effects" ref={canvas} aria-hidden="true" />
      {floats.map(({ id, box, list }) => (
        <div key={id} class="floats" style={{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }}>
          {list.map((x, i) => <span key={i} class={x.tone} style={{ animationDelay: `${i * 90}ms` }}>{x.text}</span>)}
        </div>
      ))}
    </main>
  );
}
