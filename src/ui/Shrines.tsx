import { TRIAL, TRIAL_RULES, TRIALS, type GodId } from '../data/enemies';
import { ASPECT_INFO, GOD_IDS, LATER_GODS, TRIAL_FROM } from '../data/passives';
import { attemptPrice, trialProblem, type GameState } from '../rules/game';
import { Head, n, SureButton } from './common';
import { useHot, Kbd } from './hotkeys';
import { Icon } from './icons';
import { AspectTree, GOD_ICONS } from './PassiveTree';

const LATER_ICONS: Record<string, string> = { Nanshe: 'fish', Chernobog: 'moon' };
const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** The four gods' shrines: whose blessing you have, and the trials for the others. */
export function ShrinesScreen({ g, onBack, onTrial }: { g: GameState; onBack: () => void; onTrial: (god: GodId) => void }) {
  const price = attemptPrice(g);
  const shrine = (god: GodId) => {
    const a = ASPECT_INFO[god];
    const boss = TRIALS[god];
    const yours = g.god === god;
    const won = g.won.includes(god);
    const why = trialProblem(g, god);
    return (
      <section key={god} class={`shrine-card ${a.type}`}>
        <header><Icon name={GOD_ICONS[god]} size={64} /><div><h2>{a.god}</h2><p>{capital(a.type)}. The {a.name}.</p></div>{yours && <b class="badge">Your god</b>}</header>
        {won && <p class="card identity"><span class="small">{a.image}</span><i>{a.words}</i></p>}
        {!yours && (won ? <p>You’ve won this trial, so there’s no fight. {a.god} still wants the Gold.</p> : (
          <p><b>{boss.name}</b>, level {TRIAL.level}. {TRIAL_RULES[boss.rule].name}: {TRIAL_RULES[boss.rule].text}</p>
        ))}
        {!yours && g.level >= TRIAL_FROM && (price ? (
          <SureButton class="primary" sure={won ? `Pay and follow ${a.god}?` : 'Pay for one attempt?'} onClick={() => { if (!why) onTrial(god); }}>{won ? 'Go back' : 'Face the trial'} for {n(price)} Gold</SureButton>
        ) : <button class="primary" disabled={!!why} onClick={() => onTrial(god)}>Face the trial</button>)}
        {!yours && why && <p class="problems">{why}.</p>}
        <h3>The {a.name}’s tree</h3>
        <AspectTree god={god} alloc={g.aspects[god]} />
      </section>
    );
  };
  return (
    <main class="page shrines">
      <Head title="Shrines" opener="shrines" onBack={onBack}><b class="pill">{n(g.gold)} Gold</b></Head>
      <p>{g.level < TRIAL_FROM ? `The trials open at level ${TRIAL_FROM}.` : g.won.length ? 'One god at a time. Each attempt costs Gold, win or lose. Your points in the old tree wait for you.' : 'Your first blessing is free, however often you try. You start with full life and flasks, and losing costs nothing.'}</p>
      <div class="shrine-list">{GOD_IDS.map(shrine)}
        <div class="later">{LATER_GODS.map((x) => <section key={x.god} class={`shrine-card ${x.type}`}><header><Icon name={LATER_ICONS[x.god]!} size={64} /><div><h2>{x.god}</h2><p>{capital(x.type)}. Later.</p></div></header></section>)}</div>
      </div>
    </main>
  );
}

/** After a trial: the identity the god gives you, or nothing at all. */
export function TrialEnd({ g, onDone }: { g: GameState; onDone: () => void }) {
  const hot = useHot();
  const r = g.result!;
  const god = r.trial!;
  const a = ASPECT_INFO[god];
  return (
    <main class="page narrow ended">
      <Icon name={GOD_ICONS[god]} size={96} />
      {r.identity ? <>
        <h1>You are a {a.name}</h1>
        <p class="lead">{a.image}</p>
        <p class="card identity"><i>{a.words}</i></p>
        <p>{a.god}’s tree is open under Passives. It takes points from level 55.</p>
      </> : <>
        <h1>{r.outcome === 'fled' ? 'You left the trial' : 'You lost the trial'}</h1>
        <p class="lead">You’re back at the shrine, as you were. {g.won.length ? 'Another attempt costs Gold again.' : 'You can try again whenever you like.'}</p>
      </>}
      <button class="primary big" {...hot('go')} onClick={onDone}>To the entrance<Kbd id="go" /></button>
    </main>
  );
}
