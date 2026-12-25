import { useState } from 'preact/hooks';
import { BAG_SIZE } from '../data/economy';
import type { GameState } from '../rules/game';
import { SkillWares } from './Skills';
import { Head, n, SureButton } from './common';
import { UNIQUE_IDS, UNIQUES } from '../data/uniques';
import { redeem, redeemProblem, stockFor } from '../rules/merchant';
import { isScroll, uniqueBase, uniqueLines } from '../rules/items';
import { Icon } from './icons';
import { Bag, Bulk, Doll, Grid, Preview, useGear } from './Items';
import './bench.css';

/** Gear and flasks on one tab, skills and supports on the other (SR1 a). */
export function MerchantScreen({ g, commit, onBack }: { g: GameState; commit: () => void; onBack: () => void }) {
  const [tab, setTab] = useState<'gear' | 'skills' | 'blueprints'>(g.skills.some((p) => p.skill) ? 'gear' : 'skills');
  const [side, setSide] = useState<'bag' | 'stash'>('bag');
  const stock = stockFor(g);
  const gear = useGear(g, commit, stock[0]?.id ?? null);
  return (
    <main class={`page market ${tab === 'gear' ? 'gear' : ''}`}>
      <Head title="Merchant" opener="shop" onBack={onBack}><b class="pill">{n(g.gold)} Gold</b></Head>
      <div class="switch market-tabs" role="group" aria-label="For sale">
        <button aria-pressed={tab === 'gear'} onClick={() => setTab('gear')}>Gear</button><button aria-pressed={tab === 'skills'} onClick={() => setTab('skills')}>Skills and supports</button><button aria-pressed={tab === 'blueprints'} onClick={() => setTab('blueprints')}>Blueprints</button>
      </div>
      {tab === 'blueprints' ? <Blueprints g={g} commit={commit} /> : tab === 'skills' ? <><p class="lead">“Everything here has been tested. Not by anyone you could ask.”</p><SkillWares g={g} commit={commit} /></> : (
        <div class="gear-cols">
          <section class="tray stock" aria-label="For sale">
            <p class="small">“Everything here has been tested. Not by anyone you could ask.”</p>
            <Grid gear={gear} items={stock} priced />
            {!stock.length && <p>Sold out.</p>}
            <p class="small">New stock after a delve where you beat a floor boss.</p>
          </section>
          <Preview gear={gear} />
          <div class="tray inventory">
            <Doll gear={gear} />
            <div class="switch" role="group" aria-label="Show">
              <button aria-pressed={side === 'bag'} onClick={() => setSide('bag')}>Bag {g.bag.length} of {BAG_SIZE}</button><button aria-pressed={side === 'stash'} onClick={() => setSide('stash')}>Stash {g.stash.length}</button>
            </div>
            {side === 'bag' ? <Bag gear={gear} /> : <section class="bag"><Grid gear={gear} items={g.stash} fill={BAG_SIZE} /><Bulk gear={gear} place="stash" /></section>}
          </div>
        </div>
      )}
    </main>
  );
}

/** Every Unique, what it costs in blueprints and the floor it needs (IN3 a). */
function Blueprints({ g, commit }: { g: GameState; commit: () => void }) {
  const [said, setSaid] = useState('');
  const have = g.purse.blueprints;
  return (
    <div class="shop blueprints">
      <p class="lead">{have ? '“Heaven doesn’t label its drawings. I can.”' : 'Blueprints fall from Invasions in the maze, from floor 10 on.'}</p>
      <p><b class="pill">{have} blueprint{have === 1 ? '' : 's'}</b> A Unique comes at the level of your deepest beaten floor, {g.deepest}.</p>
      {said && <p class="up" role="status">{said}</p>}
      <div class="card wares">{UNIQUE_IDS.map((id) => {
        const u = UNIQUES[id];
        const why = redeemProblem(g, id);
        const { name, icon } = uniqueBase(id);
        return (
          <div key={id} class="node">
            <span class="coin unique" style={{ width: '52px', height: '52px' }}><Icon name={icon} size={26} /></span>
            <span class="grow"><b class="name-unique">{u.name}</b><span class="kind">{name}, from floor {u.at}</span><span class="effect">{u.effect}</span><span class="small">{uniqueLines(id).join('; ')}</span></span>
            {g.deepest < u.at ? <span class="why">Beat floor {u.at}<br />{u.price} blueprints</span>
              : <SureButton class={why ? '' : 'primary'} label={why ? `${why}: ${u.name} costs ${u.price}` : undefined} sure={why ? 'Not enough' : 'Sure?'} onClick={() => { const error = redeem(g, id); setSaid(error ? `${error}.` : `${u.name} is in your ${g.bag.some((x) => !isScroll(x) && x.unique === id) ? 'bag' : 'stash'}.`); commit(); }}>{u.price} prints</SureButton>}
          </div>
        );
      })}</div>
    </div>
  );
}
