import { useState } from 'preact/hooks';
import { BAG_SIZE, MAX_FLOOR, xpToNext } from '../data/economy';
import { CHARACTER } from '../data/numbers';
import { ASPECT_INFO, TRIAL_FROM } from '../data/passives';
import { enterFloor, nameOf, regionOf, startingFloors, type GameState } from '../rules/game';
import { pointsLeft, skillWarning } from './Build';
import { Arch, Meter, n, Panel, PurseLine } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { StatSheet } from './Items';
import type { KeyId } from './keys';

export type Page = 'gear' | 'skills' | 'passives' | 'shop' | 'bench' | 'settings' | 'memories' | 'shrines';
export type Props = { g: GameState; commit: () => void; open: (p: Page) => void };

function Station({ icon, name, text, badge, hotkey, onClick }: { icon: string; name: string; text?: string; badge?: number; hotkey: KeyId; onClick: () => void }) {
  const hot = useHot();
  return <button class="station" {...hot(hotkey)} onClick={onClick}><Icon name={icon} size={30} /><span><b>{name}</b>{text && <span class="station-text">{text}</span>}</span>{!!badge && <b class="badge" aria-label={`${badge} points to spend`}>{badge}</b>}<Kbd id={hotkey} /></button>;
}
export function LevelLine({ g }: { g: GameState }) {
  const top = g.level >= CHARACTER.maxLevel;
  return <Meter class="level" name={`Level ${g.level} Vanguard${g.god ? `, ${ASPECT_INFO[g.god].name}` : ''}`} text={top ? 'Highest level' : `${n(g.xp)} / ${n(xpToNext(g.level))} XP`} value={top ? 1 : g.xp} max={top ? 1 : xpToNext(g.level)} kind="xp" label="XP" />;
}
export const pointsToSpend = (g: GameState) => { const left = pointsLeft(g); return left.main + left.aspect; };

export function HubScreen({ g, commit, open }: Props) {
  const hot = useHot();
  const floors = startingFloors(g);
  const [floor, setFloor] = useState(floors[floors.length - 1]!);
  const chosen = Math.min(floor, floors.length);
  const points = pointsToSpend(g);
  const skills = [g.main, ...g.secondary].flatMap((s) => (s ? [nameOf(s.skill)] : [])).join(', ');
  return (
    <main class="page hub">
      <header class="head"><h1>The entrance</h1><LevelLine g={g} /><b class="pill">{n(g.gold)} Gold</b></header>
      <PurseLine purse={g.purse} />
      <div class="fold">
        <Panel class="stations">
          <Station icon="shop" name="Merchant" hotkey="shop" text="“Everything here has been tested.”" onClick={() => open('shop')} />
          <Station icon="hammer" name="Crafting bench" hotkey="bench" text={`${n(g.purse.scraps)} Scraps, ${g.purse.material} boss material`} onClick={() => open('bench')} />
          <Station icon="body" name="Gear and stash" hotkey="gear" text={`Bag ${g.bag.length} of ${BAG_SIZE}, stash ${g.stash.length}`} onClick={() => open('gear')} />
          <Station icon="smite" name="Skills" hotkey="skills" text={skills || 'None yet'} onClick={() => open('skills')} />
          <Station icon="tree" name="Passives" hotkey="passives" text={points ? `${points} point${points === 1 ? '' : 's'} to spend` : 'All points spent'} badge={points} onClick={() => open('passives')} />
        </Panel>
        <Panel class="gate">
          <section class="card">
            <Arch />
            <div>
              <h2>The gate</h2>
              <p>{g.finished ? '“You reached the bottom of what’s dug. They’re still digging.”' : g.shrinesOpen && !g.god ? '“The shrines have started looking at you. Don’t take it personally.”' : g.deepest === 0 ? '“First time? They all say that. Down is that way.”' : '“Back again. The maze missed you. It said so, in its way.”'}</p>
              <p><b>{regionOf(g, chosen).name}</b></p>
              {g.deepest > 0 && <p class="small">You beat this floor’s boss before; beat it again to go deeper.</p>}
            </div>
            <div class="enter">
              {!g.main && <p class="problems">You have no main skill yet. The merchant sells one for less than you’re carrying.</p>}
              {g.main && skillWarning(g, g.main.skill) && <p class="problems">{nameOf(g.main.skill)}: {skillWarning(g, g.main.skill)}</p>}
              {floors.length > 1 && <label class="slider">Start at floor <output>{chosen}</output><input type="range" min={1} max={floors.length} value={chosen} onInput={(e) => setFloor(+e.currentTarget.value)} /></label>}
              <button class="primary big" {...hot('go')} onClick={() => { enterFloor(g, chosen); commit(); }}>Enter floor {chosen}<Kbd id="go" /></button>
            </div>
          </section>
        </Panel>
        <Panel class="more">
          <Station icon="bear" name="Shrines" hotkey="shrines" text={g.god ? `${ASPECT_INFO[g.god].god} is watching you` : g.level >= TRIAL_FROM ? 'The trials are open' : `Four gods, cold until level ${TRIAL_FROM}`} onClick={() => open('shrines')} />
          <Station icon="scroll" name="Memories" hotkey="memories" text={`${g.memories.length} of ${MAX_FLOOR} returned`} onClick={() => open('memories')} />
          <Station icon="cog" name="Settings" hotkey="settings" onClick={() => open('settings')} />
        </Panel>
      </div>
      <section class="card strip"><h2>Your numbers</h2><StatSheet g={g} /></section>
    </main>
  );
}
