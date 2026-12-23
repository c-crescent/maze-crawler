import { useState } from 'preact/hooks';
import { BAG_SIZE } from '../data/economy';
import type { GameState } from '../rules/game';
import { SkillWares } from './Build';
import { Head, n } from './common';
import { Bag, Bulk, Doll, Grid, Preview, useGear } from './Items';
import './bench.css';

/** Gear and flasks on one tab, skills and supports on the other (SR1 a). */
export function MerchantScreen({ g, commit, onBack }: { g: GameState; commit: () => void; onBack: () => void }) {
  const [tab, setTab] = useState<'gear' | 'skills'>(Object.keys(g.owned).length ? 'gear' : 'skills');
  const [side, setSide] = useState<'bag' | 'stash'>('bag');
  const stock = g.stock ?? [];
  const gear = useGear(g, commit, stock[0]?.id ?? null);
  return (
    <main class={`page market ${tab === 'gear' ? 'gear' : ''}`}>
      <Head title="Merchant" opener="shop" onBack={onBack}><b class="pill">{n(g.gold)} Gold</b></Head>
      <div class="switch market-tabs" role="group" aria-label="For sale">
        <button aria-pressed={tab === 'gear'} onClick={() => setTab('gear')}>Gear</button><button aria-pressed={tab === 'skills'} onClick={() => setTab('skills')}>Skills and supports</button>
      </div>
      {tab === 'skills' ? <><p class="lead">“Everything here has been tested. Not by anyone you could ask.”</p><SkillWares g={g} commit={commit} /></> : (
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
