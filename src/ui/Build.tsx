import { aspectPoints, mainPoints, spent, TRIAL_FROM } from '../data/passives';
import { allPassives, canAddPassive, setPassive, type GameState } from '../rules/game';
import { canRefund, canReset, refundPassive, refundPrice, resetPassives } from '../rules/merchant';
import { Head, n, SureButton } from './common';
import { PassiveTree } from './PassiveTree';

export function pointsLeft(g: GameState) {
  const s = spent(allPassives(g));
  return { main: mainPoints(g.level) - s.main, aspect: g.god ? aspectPoints(g.level) - s.aspect : 0 };
}

export function PassivesScreen({ g, commit, onBack }: { g: GameState; commit: () => void; onBack: () => void }) {
  const left = pointsLeft(g);
  return (
    <main class="page passives">
      <Head title="Passives" opener="passives" onBack={onBack}><b class="pill">{left.main} point{left.main === 1 ? '' : 's'}{g.god ? `, ${left.aspect} aspect` : ''}</b></Head>
      <PassiveTree alloc={allPassives(g)} level={g.level} god={g.god} showAspect={g.level >= TRIAL_FROM || !!g.god} canAdd={(id) => canAddPassive(g, id)} canRemove={(id) => canRefund(g, id)} refund={g.delve ? undefined : refundPrice(g)}
        onSet={(id, r) => { if (r < (allPassives(g)[id] ?? 0)) refundPassive(g, id); else setPassive(g, id, r); commit(); }} />
      <footer>{g.delve ? <p class="small">You can take points back at the entrance.</p> : <>
        {canReset(g) ? <SureButton sure="Yes, take back every point" onClick={() => { resetPassives(g); commit(); }}>Take back every point: 1 boss material</SureButton> : <button disabled>Take back every point: 1 boss material</button>}
        <span class="small">One point costs <span class={g.gold < refundPrice(g) ? 'problems' : ''}>{n(refundPrice(g))} Gold</span>, more at higher levels. You have {n(g.gold)} Gold and {g.purse.material} boss material.</span></>}</footer>
    </main>
  );
}
