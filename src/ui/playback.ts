import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Fight, FightEvent, Look, Pack, Step } from '../rules/fight';
import { n } from './common';
import { BURN, COLORS, FLASK_RECIPES, FOE_CALL, FOE_GUARD, LANDS, middle, POUND, RECIPES, SLAM, Stage, type Box, type Point, type Recipe } from './effects';

/** The turn's pace, in milliseconds (UI doc, AN2 a): your move, the pause after it lands, one enemy's move, the time between enemies. */
const PACE = { mine: 480, pause: 330, each: 240, gap: 170, most: 700 };
const FLOAT = 1100;

export interface Float { tone: string; text: string }
export interface FloatGroup { id: number; box: Box; list: Float[] }
export interface Shown extends Look { /** Packs that just died and are fading out. */ gone: ReadonlySet<string> }

/** Damage and messages from one step, added up per card. */
export function sumUp(events: readonly FightEvent[]): Float[] {
  const out: Float[] = [];
  for (const tone of ['hit', 'crit', 'dot', 'hurt', 'heal'] as const) {
    const total = events.filter((e) => e.tone === tone).reduce((a, e) => a + (parseFloat(e.text.replace('+', '')) || 0), 0);
    if (total) out.push({ tone, text: tone === 'heal' ? `+${n(total)}` : tone === 'crit' ? `${n(total)}!` : n(tone === 'hurt' ? total : Math.abs(total)) });
  }
  const words = new Map<string, number>();
  for (const e of events) if (e.tone === 'info' && !/^[+-]?\d/.test(e.text)) words.set(e.text, (words.get(e.text) ?? 0) + 1);
  for (const [text, count] of words) out.push({ tone: 'info', text: count > 1 ? `${text} ×${count}` : text });
  return out.slice(0, 5);
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const hurts = (e: FightEvent) => e.tone === 'hit' || e.tone === 'crit' || e.tone === 'dot';

/** Plays the steps of your last action in order. The fight itself is already decided; this only delays what the screen shows. */
export function usePlayback(f: Fight, root: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>) {
  const [, redraw] = useState(0);
  const s = useRef({ timers: [] as number[], shown: null as Shown | null, floats: [] as FloatGroup[], moves: [] as Animation[], stage: null as Stage | null, next: 0 }).current;
  const draw = () => redraw((x) => x + 1);

  const skip = () => {
    s.timers.forEach(clearTimeout);
    s.moves.forEach((m) => m.cancel());
    s.stage?.clear();
    s.timers = [];
    s.moves = [];
    s.floats = [];
    s.shown = null;
  };
  useEffect(() => {
    f.recording = true;
    if (canvas.current) s.stage = new Stage(canvas.current);
    return () => { f.recording = false; skip(); };
  }, [f]);

  const at = (ms: number, run: () => void) => { s.timers.push(window.setTimeout(() => { run(); draw(); }, ms)); };
  const find = (sel: string) => root.current?.querySelector<HTMLElement>(sel) ?? null;
  const box = (sel: string): Box | null => {
    const r = find(sel)?.getBoundingClientRect();
    const o = canvas.current?.getBoundingClientRect();
    return r && o ? { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height } : null;
  };
  /** A pack's card, or the card of the lane's totems. */
  const card = (id: string) => `:is([data-id="${id}"], [data-ids~="${id}"])`;
  const move = (sel: string, frames: Keyframe[], duration: number) => { if (!still()) { const m = find(sel)?.animate(frames, { duration, easing: 'ease-out' }); if (m) s.moves.push(m); } };
  const shake = (sel: string, k: number, ms = 290) => move(sel, [
    { transform: 'none', filter: 'brightness(1)' }, { transform: `translate(${5 * k}px, ${-7 * k}px) rotate(${2.4 * k}deg)`, filter: 'brightness(1.9)', offset: 0.18 },
    { transform: `translate(${-4 * k}px, ${3 * k}px) rotate(${-1.6 * k}deg)`, offset: 0.45 }, { transform: 'none', filter: 'brightness(1)' },
  ], ms);
  /** A front strike knocks the card straight back instead of shaking it. */
  const push = (sel: string, k: number) => move(sel, [
    { transform: 'none', filter: 'brightness(1)' }, { transform: `translateY(${-20 * k}px) scale(${1 - 0.09 * k})`, filter: 'brightness(1.9)', offset: 0.25 },
    { transform: `translateY(${4 * k}px) scale(1.01)`, offset: 0.7 }, { transform: 'none', filter: 'brightness(1)' },
  ], 340);
  const float = (sel: string, events: readonly FightEvent[]) => {
    const list = sumUp(events);
    const b = list.length ? box(sel) : null;
    if (!b) return;
    const group = { id: s.next++, box: b, list };
    s.floats = [...s.floats, group];
    at(FLOAT + list.length * 90, () => { s.floats = s.floats.filter((x) => x !== group); });
  };

  const play = (before: Look, source: string) => {
    s.shown = { ...before, gone: new Set() };
    const seen = (a: Step, prev: Look) => a.who === 'you' || a.events.length > 0 || prev.packs.some((p) => a.after.packs.find((x) => x.id === p.id)?.distance !== p.distance);
    const steps = f.steps.filter((x, i, all) => seen(x, all[i - 1]?.after ?? before));
    const gap = Math.min(PACE.gap, PACE.most / Math.max(1, steps.length - 1));
    let t = 0;
    let end = 0;
    steps.forEach((step, i) => {
      const lands = start(step, t, source, (steps[i - 1]?.after ?? before).totems);
      end = Math.max(end, t + lands + (step.who === 'you' ? 60 : 160));
      t += i === 0 ? lands + PACE.pause : gap;
    });
    const last = steps[steps.length - 1];
    if (last && before.packs.some((p) => !last.after.packs.some((x) => x.id === p.id))) end = Math.max(end, t - gap + 420);
    at(end, () => { s.shown = null; });
  };

  /** Schedules one step and returns how long until it lands. */
  const start = (step: Step, t: number, source: string, before: Look['totems']): number => {
    const { who, what, events } = step;
    // Turning an aura off shows nothing.
    const skill = who === 'you' && what in RECIPES ? (what as keyof typeof RECIPES) : null;
    const plain: Recipe | null = skill && !(skill !== 'attack' && f.auras[skill] === false) ? RECIPES[skill] : who === 'you' && what in FLASK_RECIPES ? FLASK_RECIPES[what as keyof typeof FLASK_RECIPES] : null;
    const placed = step.after.totems.filter((x) => !before.some((y) => y.id === x.id));
    const isTotem = step.after.totems.some((x) => x.id === who);
    const recipe: Recipe | null = placed.length && plain ? { move: 'rise', color: plain.color, weight: plain.weight }
      : plain ?? (isTotem && events.length ? (what === 'pound' ? POUND : what === 'slam' ? SLAM : what === 'holyFlameTotem' ? BURN : what in RECIPES ? RECIPES[what as keyof typeof RECIPES] : null) : null);
    const lands = still() ? 0 : recipe ? PACE.mine * LANDS[recipe.move] : who === 'you' ? 0 : what === 'devour' ? 0 : PACE.each * 0.4;
    const packOf = (id: string): Pack | undefined => s.shown?.packs.find((p) => p.id === id || p.members.some((m) => m.id === id)) ?? step.after.packs.find((p) => p.id === id || p.members.some((m) => m.id === id));

    at(t, () => {
      if (still() || !s.stage) return;
      const struck = (list: FightEvent[]) => [...new Set(list.map((e) => packOf(e.target)?.id).filter((x) => !!x))].map((id) => box(card(id!))).filter((b) => !!b) as Box[];
      if (recipe) {
        const targets = struck(events.filter((e) => e.target !== 'you' && !e.splash && (hurts(e) || e.text === 'miss')));
        const button = box(source) ?? box('.fan');
        const { move: shape } = recipe;
        const fan = box('.fan');
        let from = button;
        if (shape === 'guard') from = box('.life-side');
        else if (shape === 'reach') from = box(isTotem ? card(who) : '.life-side .bar');
        else if (shape === 'rise') from = box(`.lanes .panel:nth-child(${(placed[0]?.lane ?? 1) + 1})`);
        else if (shape === 'pulse' && fan && button) from = { ...fan, y: middle(button)[1], h: 1 };
        else if (shape === 'wave') {
          const x = Math.min(...targets.map((b) => b.x));
          from = isTotem ? { x, y: 0, w: Math.max(...targets.map((b) => b.x + b.w)) - x, h: 1 } : box('.lanes');
        }
        if (from) s.stage.play(recipe, from, targets, PACE.mine);
        for (const x of placed.slice(1)) { const lane = box(`.lanes .panel:nth-child(${x.lane + 1})`); if (lane) s.stage.play(recipe, lane, [], PACE.mine); }
        if (who === 'you') move(source, [{ scale: '1' }, { scale: '0.92' }, { scale: '1' }], 160);
        else shake(card(who), 0.4);
      } else if (what === 'devour') {
        const [a, b] = [box(card(who)), box('.life-side .bar')];
        if (a && b) s.stage.heal(b, 0, 0, [middle(a)], 0.4, COLORS.life);
      } else if (who !== 'you') {
        const big = what === 'big' ? 1.7 : 1;
        const attacks = events.some((e) => e.target === 'you' || step.after.totems.concat(s.shown?.totems ?? []).some((x) => x.id === e.target));
        if (attacks) move(card(who), [{ transform: 'none' }, { transform: `translateY(${20 * big}px) scale(${1 + 0.05 * big})`, offset: 0.4 }, { transform: 'none' }], PACE.each * (big > 1 ? 1.4 : 1));
        const guarded = what === 'guard' ? [who] : what === 'ward' ? step.after.packs.map((p) => p.id) : [];
        for (const id of guarded) { const b = box(card(id)); if (b) s.stage.play(FOE_GUARD, b, [], PACE.mine); }
        if (what === 'summon') { const added = step.after.packs.find((p) => !s.shown?.packs.some((x) => x.id === p.id)); const lane = added && box(`.lanes .panel:nth-child(${added.lane + 1})`); if (lane) s.stage.play(FOE_CALL, lane, [], PACE.mine); }
      }
    });

    at(t + lands, () => {
      const prev = s.shown ?? { ...f.look(), gone: new Set<string>() };
      const { after } = step;
      const groups = new Map<string, FightEvent[]>();
      for (const e of events) { const id = e.target === 'you' ? 'you' : packOf(e.target)?.id; if (id) groups.set(id, [...(groups.get(id) ?? []), e]); }
      for (const [id, list] of groups) {
        float(id === 'you' ? '.life-side' : card(id), list);
        const direct = list.filter((e) => e.tone === 'hit' || e.tone === 'crit');
        if (id !== 'you' && direct.length) (recipe?.move === 'front' ? push : shake)(card(id), 0.5 + (recipe?.weight ?? 0.4) * (direct.some((e) => e.tone === 'crit') ? 1.3 : 0.9));
      }
      if (who !== 'you' && events.some((e) => e.tone === 'hurt')) move('.life-side .meter', [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], PACE.each);
      for (const e of events) if (e.text === 'hit' && after.totems.concat(prev.totems).some((x) => x.id === e.target)) shake(card(e.target), 0.5);
      if (!still()) heals(step, prev, source);
      // Whoever just died stays, empty, until the turn has played.
      const dead = prev.packs.filter((p) => !after.packs.some((x) => x.id === p.id));
      s.shown = { ...after, packs: [...after.packs, ...dead.map((p) => ({ ...p, members: p.members.map((m) => ({ ...m, life: 0, ward: 0 })) }))], gone: new Set(dead.map((p) => p.id)) };
    });
    return lands;
  };

  const heals = ({ who, what, events, after }: Step, prev: Look, source: string) => {
    const bar = box('.life-side .bar');
    const list = events.filter((e) => e.target === 'you' && e.tone === 'heal');
    const got = list.reduce((a, e) => a + (parseFloat(e.text.replace('+', '')) || 0), 0);
    const share = got / f.stats.maxLife;
    if (bar && got > 0) {
      const from: Point[] = [];
      const add = (b: Box | null) => { if (b) from.push(middle(b)); };
      for (const e of list) {
        if (e.from === 'flask') add(box(`[data-act="flask${e.slot}"]`));
        else if (e.from === 'hit' || e.from === 'kill') for (const p of prev.packs) { if (events.some((x) => hurts(x) && (x.target === p.id || p.members.some((m) => m.id === x.target)))) add(box(card(p.id))); }
        else if (e.from === 'steal') add(box(card(prev.packs[0]?.id ?? '')));
      }
      const now = after.life / f.stats.maxLife;
      s.stage?.heal(bar, now - share, now, from.length ? from : [middle(bar)], share * 2.4, COLORS.life);
    }
    const mana = box('.mana-side .bar');
    const flask = box(source);
    if (what === 'mana' && mana && flask && after.mana > prev.mana) s.stage?.heal(mana, prev.mana / f.stats.maxMana, after.mana / f.stats.maxMana, [middle(flask)], 0.5, COLORS.mana);
    if (what === 'heal') for (const p of after.packs) {
      const old = prev.packs.find((x) => x.id === p.id);
      const share = (x: Pack) => x.members.reduce((a, m) => a + m.life, 0) / Math.max(1, x.members.reduce((a, m) => a + m.maxLife, 0));
      const b = old && share(p) > share(old) ? box(`${card(p.id)} .members`) : null;
      if (b && old) s.stage?.heal(b, share(old), share(p), [middle(box(card(who)) ?? b)], 0.4, COLORS.life);
    }
    if (what === 'mend' && events.some((e) => e.text === 'mends')) {
      const b = box(`${card(who)} .members`);
      const [old, m] = [prev.packs.find((p) => p.id === who)?.members[0], after.packs.find((p) => p.id === who)?.members[0]];
      if (b && old && m) s.stage?.heal(b, old.life / m.maxLife, m.life / m.maxLife, [middle(box(card(who)) ?? b)], 0.5, COLORS.life);
    }
  };

  return { shown: s.shown, floats: s.floats, playing: s.shown !== null, skip, play };
}
