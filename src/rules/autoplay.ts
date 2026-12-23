import type { Setup } from '../data/builds';
import { FLASKS } from '../data/flasks';
import { Fight, type FightAction } from './fight';
import { chargesPerUse, flaskValue, type FlaskKind } from './items';

/** The strongest flask of a kind that still has a use in it. */
function flask(f: Fight, kind: FlaskKind): FightAction {
  const ready = f.flasks.map((x, slot) => ({ x, slot })).filter(({ x }) => x.flask === kind && x.charges >= chargesPerUse(x));
  return { kind: 'flask', slot: ready.sort((a, b) => flaskValue(b.x) - flaskValue(a.x) || a.x.charges - b.x.charges)[0]?.slot ?? -1 };
}

/** A simple, sensible player, used by the tests and the "Auto" button. */
export function suggest(f: Fight): FightAction {
  const ok = (a: FightAction) => f.blockedReason(a) === null;
  const options: FightAction[] = [];
  if (f.life < 0.6 * f.lifeCap) options.push(flask(f, 'life'));
  if (f.setup.main && f.mana < f.cost(f.setup.main).mana) options.push(flask(f, 'mana'));
  if (f.ailments.burns.length + f.ailments.poisons.length > 1) options.push(flask(f, 'cleanse'));
  const long = f.setup.fight !== 'normal';
  // Flasks with a bonus are for hard fights, one use at a time.
  if (long) f.flasks.forEach((x, slot) => { if (FLASKS[x.flask].gives && !f.bonuses.some((b) => b.flask === x.id)) options.push({ kind: 'flask', slot }); });
  f.setup.secondary.forEach((s, index) => {
    const a: FightAction = { kind: 'secondary', index };
    if (['determination', 'anger', 'vitality'].includes(s.skill)) {
      if (!f.auras[s.skill]) options.push(a);
    } else if (s.skill === 'berserk' || s.skill === 'ancestralCry' || s.skill === 'enduringCry') {
      if (long) options.push(a);
    } else options.push(a);
  });
  const totem = f.setup.main?.skill === 'devouringTotem' || f.setup.main?.skill === 'shockWaveTotem';
  if (!totem || !f.totems.length) options.push({ kind: 'main' });
  options.push({ kind: 'attack' }, { kind: 'advance' }, { kind: 'wait' }, { kind: 'main' }, { kind: 'flee' });
  return options.find(ok) ?? { kind: 'wait' };
}

export function autoplay(setup: Setup, seed: number, limit = 600): Fight {
  const f = new Fight(setup, seed);
  for (let i = 0; i < limit && !f.outcome; i++) if (!f.act(suggest(f))) break;
  return f;
}
