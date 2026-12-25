import { useState } from 'preact/hooks';
import { BAG_SIZE, MAPPED_FLOORS, xpToNext } from '../data/economy';
import { CHARACTER } from '../data/numbers';
import { ASPECT_INFO, TRIAL_FROM } from '../data/passives';
import { enterFloor, regionOf, startingFloors, type GameState } from '../rules/game';
import { nameOf } from '../rules/scrolls';
import { pointsLeft } from './Build';
import { skillWarning } from './Skills';
import { Arch, Meter, n, Panel, PurseLine } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { StatSheet } from './Items';
import type { SkillId } from '../data/skills';
import type { KeyId } from './keys';

export type Page = 'gear' | 'skills' | 'passives' | 'shop' | 'bench' | 'settings' | 'memories' | 'shrines' | 'characters';
/** The inventory's button has two keys: one for gear, one for skills. */
export const inventorySide = (e: MouseEvent): Page => ((e.currentTarget as HTMLElement).dataset.by === 'skills' ? 'skills' : 'gear');
export type Props = { g: GameState; commit: () => void; open: (p: Page) => void };

function Station({ icon, name, text, badge, hotkey, also, onClick }: { icon: string; name: string; text?: string; badge?: number; hotkey: KeyId; /** A second key. */ also?: KeyId; onClick: (e: MouseEvent) => void }) {
  const hot = useHot();
  return <button class="station" {...hot(hotkey, also)} onClick={onClick}><Icon name={icon} size={30} /><span><b>{name}</b>{text && <span class="station-text">{text}</span>}</span>{!!badge && <b class="badge" aria-label={`${badge} points to spend`}>{badge}</b>}<Kbd id={hotkey} />{also && <Kbd id={also} />}</button>;
}
export function LevelLine({ g }: { g: GameState }) {
  const top = g.level >= CHARACTER.maxLevel;
  return <Meter class="level" name={`${g.name}, level ${g.level} Vanguard${g.god ? `, ${ASPECT_INFO[g.god].name}` : ''}`} text={top ? 'Highest level' : `${n(g.xp)} / ${n(xpToNext(g.level))} XP`} value={top ? 1 : g.xp} max={top ? 1 : xpToNext(g.level)} kind="xp" label="XP" />;
}
export const pointsToSpend = (g: GameState) => { const left = pointsLeft(g); return left.main + left.aspect; };

export function HubScreen({ g, commit, open }: Props) {
  const hot = useHot();
  const floors = startingFloors(g);
  const [floor, setFloor] = useState(floors[floors.length - 1]!);
  const chosen = Math.min(floor, floors.length);
  const points = pointsToSpend(g);
  const mine = g.skills.flatMap((p) => (p.skill ? [p.skill.scroll as SkillId] : []));
  const skills = mine.map(nameOf).join(', ');
  const warnings = mine.flatMap((id) => { const w = skillWarning(g, id); return w ? [`${nameOf(id)}: ${w}`] : []; });
  const region = regionOf(g, chosen);
  return (
    <main class="page hub">
      <header class="head"><h1>The entrance</h1><LevelLine g={g} /><b class="pill">{n(g.gold)} Gold</b></header>
      <PurseLine purse={g.purse} />
      <div class="fold">
        <Panel class="stations">
          <Station icon="shop" name="Merchant" hotkey="shop" text="“Everything here has been tested.”" onClick={() => open('shop')} />
          <Station icon="hammer" name="Crafting bench" hotkey="bench" text={`${n(g.purse.scraps)} Scraps, ${g.purse.material} boss material`} onClick={() => open('bench')} />
          <Station icon="body" name="Inventory" hotkey="gear" also="skills" text={`Bag ${g.bag.length} of ${BAG_SIZE}. ${skills || 'No skills yet'}`} onClick={(e) => open(inventorySide(e))} />
          <Station icon="tree" name="Passives" hotkey="passives" text={points ? `${points} point${points === 1 ? '' : 's'} to spend` : 'All points spent'} badge={points} onClick={() => open('passives')} />
        </Panel>
        <Panel class="gate">
          <section class="card">
            <Arch />
            <div>
              <h2>The gate</h2>
              <p>{g.finished ? '“All the way down, and back. Hardly anyone does the second half.”' : g.shrinesOpen && !g.god ? '“The shrines have started looking at you. Don’t take it personally.”' : g.deepest >= MAPPED_FLOORS ? '“That was the part with signs. Below that, nobody has written anything down.”' : g.deepest === 0 ? '“First time? They all say that. Down is that way.”' : '“Back again. The maze missed you. It said so, in its way.”'}</p>
              <p><b>{region?.name ?? 'A different place every time'}</b></p>
              {g.deepest > 0 && <p class="small">You beat this floor’s boss before; beat it again to go deeper.</p>}
            </div>
            <div class="enter">
              {!mine.length && <p class="problems">You use no skill yet. The merchant sells them.</p>}
              {warnings.map((w) => <p key={w} class="problems">{w}</p>)}
              {floors.length > 1 && <label class="slider">Start at floor <output>{chosen}</output><input type="range" min={1} max={floors.length} value={chosen} onInput={(e) => setFloor(+e.currentTarget.value)} /></label>}
              <button class="primary big" {...hot('go')} onClick={() => { enterFloor(g, chosen); commit(); }}>Enter floor {chosen}<Kbd id="go" /></button>
            </div>
          </section>
        </Panel>
        <Panel class="more">
          <Station icon="bear" name="Shrines" hotkey="shrines" text={g.god ? `${ASPECT_INFO[g.god].god} is watching you` : g.level >= TRIAL_FROM ? 'The trials are open' : `Four gods, cold until level ${TRIAL_FROM}`} onClick={() => open('shrines')} />
          <Station icon="scroll" name="Memories" hotkey="memories" text={`${g.memories.length} of ${MAPPED_FLOORS} returned${g.finished ? ', and the heart' : ''}`} onClick={() => open('memories')} />
          <Station icon="people" name="Characters" hotkey="characters" text={g.others.length ? `${g.name}, and ${g.others.length} waiting` : `Only ${g.name}, so far`} onClick={() => open('characters')} />
          <Station icon="cog" name="Settings" hotkey="settings" onClick={() => open('settings')} />
        </Panel>
      </div>
      <section class="card strip"><h2>Your numbers</h2><StatSheet g={g} /></section>
    </main>
  );
}
