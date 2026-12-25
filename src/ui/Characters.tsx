import { useState } from 'preact/hooks';
import { CHOICE_KEYS } from './keys';
import { ASPECT_INFO } from '../data/passives';
import { WEAPONS, type WeaponType } from '../data/numbers';
import { createCharacter, deleteCharacter, everyone, NAME_LENGTH, nameProblem, renameCharacter, switchTo } from '../rules/characters';
import { STARTING_WEAPONS, type Character, type GameState } from '../rules/game';
import { withYou } from '../rules/scrolls';
import { Head, n } from './common';
import { Kbd, useHot } from './hotkeys';
import { Icon } from './icons';
import { GOD_ICONS } from './PassiveTree';

export function NameField({ value, label, hint, onInput }: { value: string; label: string; hint?: string; onInput: (x: string) => void }) {
  return <label class="name-field">{label}<input type="text" maxLength={NAME_LENGTH} autocomplete="off" spellcheck={false} value={value} placeholder={hint} onInput={(e) => onInput(e.currentTarget.value)} /></label>;
}
export function WeaponChoice({ value, onPick }: { value: WeaponType; onPick: (w: WeaponType) => void }) {
  const hot = useHot();
  return (
    <div class="choice" role="group" aria-label="What are you holding?"><span class="legend">What are you holding?</span>
      <div>{STARTING_WEAPONS.map((w, i) => <button key={w} {...hot(CHOICE_KEYS[i])} aria-pressed={w === value} onClick={() => onPick(w)}>{WEAPONS[w].name}<span class="small block">{WEAPONS[w].hands === 1 ? 'One hand' : 'Two hands'}</span><Kbd id={CHOICE_KEYS[i]} /></button>)}</div></div>
  );
}

/** Everyone in this save (SV1 a). `onPlay` runs after you've become someone else. */
export function CharactersScreen({ g, commit, onBack, onPlay }: { g: GameState; commit: () => void; onBack: () => void; onPlay: () => void }) {
  const [open, setOpen] = useState<{ id: number; what: 'rename' | 'delete' } | null>(null);
  const [typed, setTyped] = useState('');
  const [said, setSaid] = useState('');
  const [name, setName] = useState('');
  const [weapon, setWeapon] = useState<WeaponType>('axe');
  const [making, setMaking] = useState(false);
  const hot = useHot();
  const run = (error: string | null, then: () => void) => { if (error) { setSaid(`${error}.`); return; } setSaid(''); setOpen(null); commit(); then(); };
  const start = (id: number, what: 'rename' | 'delete', text: string) => { setOpen(open?.id === id && open.what === what ? null : { id, what }); setTyped(text); setSaid(''); };
  const all = everyone(g);
  const card = (c: Character) => {
    const mine = c.id === g.id;
    const things = Object.keys(c.worn).length + c.flasks.length + c.bag.length + withYou(c).length;
    return (
      <section key={c.id} class={`card person ${mine ? 'now' : ''}`} aria-label={c.name}>
        <header><Icon name={c.god ? GOD_ICONS[c.god] : 'you'} size={52} /><div><h2>{c.name}</h2><p>Level {c.level} Vanguard{c.god ? `, ${ASPECT_INFO[c.god].name}` : ''}</p></div>{mine && <b class="pill">Playing</b>}</header>
        <dl><div class="row"><dt>God</dt><dd>{c.god ? ASPECT_INFO[c.god].god : 'None yet'}</dd></div><div class="row"><dt>Deepest floor beaten</dt><dd>{c.deepest || 'None yet'}{c.finished ? ', the heart' : ''}</dd></div></dl>
        <div class="buttons">
          {!mine && <button class="primary" onClick={() => run(switchTo(g, c.id), onPlay)}>Play {c.name}</button>}
          <button class="small-button" aria-expanded={open?.id === c.id && open.what === 'rename'} onClick={() => start(c.id, 'rename', c.name)}>Rename</button>
          <button class="small-button" disabled={all.length < 2} title={all.length < 2 ? 'The last one has to stay' : undefined} aria-expanded={open?.id === c.id && open.what === 'delete'} onClick={() => start(c.id, 'delete', '')}>Delete</button>
        </div>
        {open?.id === c.id && open.what === 'rename' && <div class="asking"><NameField label="New name" value={typed} onInput={setTyped} /><button disabled={!!nameProblem(g, typed, c.id)} onClick={() => run(renameCharacter(g, c.id, typed), () => {})}>Save the name</button></div>}
        {open?.id === c.id && open.what === 'delete' && <div class="asking"><p>This can’t be undone. Their gear, flasks, scrolls and bag go to the stash: {n(things)} things. Their level, passives and memories are gone.</p>
          <NameField label={`Type “${c.name}” to be sure`} value={typed} onInput={setTyped} /><button class="warn" disabled={typed.trim().toLowerCase() !== c.name.toLowerCase()} onClick={() => run(deleteCharacter(g, c.id, typed), () => {})}>Delete {c.name} for good</button></div>}
        {said && open?.id === c.id && <p class="problems" role="status">{said}</p>}
      </section>
    );
  };
  const why = name ? nameProblem(g, name) : 'Pick a name';
  return (
    <main class="page characters">
      <Head title="Characters" opener="characters" onBack={onBack}><b class="pill">{all.length}</b></Head>
      <p class="lead">“One of you at a time, please. The rest can wait over there.”</p>
      <p>Everyone shares the stash, the Gold, the currencies and the merchant. Levels, gear, passives, gods and memories are their own.</p>
      <div class="people">{all.map(card)}</div>
      {!making ? <button class="big" onClick={() => { setMaking(true); setSaid(''); }}>Someone new</button> : (
        <section class="card person"><h2>Someone new</h2>
          <NameField label="Name" value={name} onInput={setName} />
          <WeaponChoice value={weapon} onPick={setWeapon} />
          <p class="small">They start at level 1 with that weapon and two flasks. If you have less than 80 Gold, you’re given up to 80.</p>
          {name && why && <p class="problems" role="status">{why}.</p>}
          <button class="primary big" {...hot('go')} disabled={!!why} onClick={() => run(createCharacter(g, name, weapon), onPlay)}>Begin<Kbd id="go" /></button>
        </section>
      )}
    </main>
  );
}
