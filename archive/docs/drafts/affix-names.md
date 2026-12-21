# Affix names

Random items are named after their affixes, "Stout Plate of the Ox". The naming rules are in [items-economy.md](../gdd/items-economy.md#item-names); the live list is `src/content/affixNames.ts`.

**Style:** short, dry, physical words that hint at the stat. One image per affix that grows with the roll; the flat and % versions of a stat get different images. Generic affixes have five names, weakest to strongest roll (T5 → T1); specials have one.

## Pure prefixes

| Affix | Key | Names |
|---|---|---|
| Physical Power | `physPower` | Firm, Heavy, Brutal, Ferocious, Murderous |
| % Physical Power | `physPowerPct` | Mean, Spiteful, Cruel, Pitiless, Butchering |
| Magic Power | `magicPower` | Murmuring, Whispering, Chanting, Howling, Thundering |
| % Magic Power | `magicPowerPct` | Flickering, Lamplit, Glowing, Blazing, Radiant |
| Damage | `dmgPct` | Grim, Harsh, Fell, Dire, Ruinous |
| Magic Pierce | `mrPierce` | Prying, Probing, Seeping, Piercing, Unraveling |
| Max HP | `maxHp` | Hale, Stout, Burly, Hulking, Towering |
| % Max HP | `maxHpPct` | Hearty, Rugged, Tireless, Enduring, Deathless |
| Healing Done | `healDone` | Gentle, Kindly, Soothing, Restoring, Lifegiving |
| Armor | `armor` | Stiff, Studded, Banded, Bolted, Fortified |
| % Armor | `armorPct` | Dense, Hardened, Stony, Steely, Adamant |
| Evasion | `evasion` | Light, Supple, Nimble, Slippery, Elusive |
| % Evasion | `evasionPct` | Faint, Hazy, Misty, Ghostly, Formless |
| Ward | `wardMax` | Chalked, Etched, Inscribed, Sealed, Inviolate |
| % Ward | `wardMaxPct` | Glassy, Gleaming, Gilded, Lustrous, Mirrored |
| Damage Reduction | `dmgReduce` | Padded, Braced, Dogged, Unbending, Unbroken |

## Pure suffixes

Weakest to strongest roll, T5 → T1. "The" is part of the name only where shown.

| Affix | Key | Names |
|---|---|---|
| Strength | `str` | of the Goat, of the Boar, of the Ox, of the Bear, of the Elephant |
| Agility | `agi` | of the Mouse, of the Hare, of the Fox, of the Lynx, of the Falcon |
| Intellect | `int` | of the Novice, of the Reader, of the Tutor, of the Master, of the Sage |
| Vitality | `vit` | of the Sapling, of the Birch, of the Elm, of the Oak, of the Banyan |
| Crit Chance | `crit` | of the Burr, of the Needle, of the Hook, of the Fang, of the Talon |
| Crit Damage | `critDmg` | of Bruises, of Scars, of Wounds, of Maiming, of Slaughter |
| Haste | `haste` | of the Draft, of the Breeze, of the Gust, of the Gale, of the Storm |
| Accuracy | `accuracy` | of Guessing, of Aiming, of Judgment, of Precision, of Certainty |
| Magic Resistance | `mr` | of Wax, of Clay, of Salt, of Lead, of Jade |
| Crit Resistance | `critResist` | of the Fence, of the Palisade, of the Wall, of the Rampart, of the Citadel |
| Regen | `regen` | of the Drip, of the Trickle, of the Spring, of the Stream, of the River |
| Healing Received | `healRecv` | of Crumbs, of Bread, of Broth, of Supper, of the Feast |
| Hardy | `dotTaken` | of Herbs, of Salves, of Tonics, of Antidotes, of the Cure |
| Effect Duration | `buffDuration` | of the Minute, of the Hour, of the Day, of the Season, of the Age |
| Lingering | `dotDuration` | of the Itch, of the Ache, of the Fever, of the Canker, of Pestilence |

## Hybrids

Weakest to strongest roll, T5 → T1. Hybrid prefixes are people or creatures.

| Affix | Key | Names |
|---|---|---|
| Physical Power + Accuracy | `physAcc` | Recruit's, Soldier's, Veteran's, Duelist's, Champion's |
| Physical Power + Max HP | `physHp` | Laborer's, Brawler's, Wrestler's, Gladiator's, Giant's |
| Magic Power + Ward | `magicWard` | Dabbler's, Conjurer's, Warlock's, Sorcerer's, Archmage's |
| Magic Power + Healing Done | `magicHeal` | Nurse's, Midwife's, Apothecary's, Physician's, Shaman's |
| Max HP + Armor | `hpArmor` | Beetle's, Crab's, Tortoise's, Pangolin's, Crocodile's |
| Armor + Evasion | `armorEvasion` | Scout's, Outrider's, Lancer's, Captain's, Warlord's |
| Evasion + Max HP | `evasionHp` | Fawn's, Doe's, Gazelle's, Buck's, Elk's |
| Ward + Max HP | `wardHp` | Acolyte's, Monk's, Priest's, Abbot's, Saint's |
| Armor + Magic Resistance | `armorMr` | Porter's, Watchman's, Gatekeeper's, Protector's, Guardian's |
| Strength + Agility | `strAgi` | of the Stoat, of the Badger, of the Wolverine, of the Leopard, of the Lion |
| Strength + Intellect | `strInt` | of the Potter, of the Mason, of the Smith, of the Shipwright, of the Architect |
| Agility + Intellect | `agiInt` | of the Juggler, of the Gambler, of the Smuggler, of the Spy, of the Trickster |
| Strength + Vitality | `strVit` | of the Pebble, of the Boulder, of the Crag, of the Cliff, of the Mountain |
| Agility + Vitality | `agiVit` | of the Duck, of the Goose, of the Stork, of the Crane, of the Albatross |
| Intellect + Vitality | `intVit` | of the Aunt, of the Elder, of the Grandmother, of the Matriarch, of the Ancestor |
| All Attributes | `allAttrs` | of the Comet, of the Moon, of the Star, of the Sun, of the Heavens |
| Crit Chance + Crit Damage | `critCritDmg` | of the Thug, of the Cutthroat, of the Killer, of the Hangman, of the Headsman |
| Crit Chance + Accuracy | `critAcc` | of the Kite, of the Buzzard, of the Hawk, of the Osprey, of the Eagle |
| Magic Resistance + Regen | `mrRegen` | of Lichen, of Moss, of Fern, of Ivy, of the Lotus |

## Specials

Trinkets only, one name each. The effect lines on items keep the affix's own name ("Echo: Every 10 s…").

| Affix | Key | Name |
|---|---|---|
| Opening Strike | `openingStrike` | Ambushing |
| Bloodied | `bloodied` | Bloodied |
| Unscathed | `unscathed` | Unscathed |
| Leeching | `leeching` | Leeching |
| Mighty | `mighty` | Mighty |
| Lacerating | `lacerating` | Lacerating |
| Echo | `echo` | Echoing |
| Momentum | `momentum` | Relentless |
| Rallying | `rallying` | Rallying |
| Sundering | `sundering` | Sundering |
| Giantslayer | `giantslayer` | Giantslaying |
| Glass Edge | `glassEdge` | Glass-Edged |
| First Blood | `firstBlood` | Eager |
| Foresight | `foresight` | of Foresight |
| Prospector | `prospector` | of the Prospector |
| Scholar | `scholar` | of the Scholar |
| Salvager | `salvager` | of the Salvager |
| Fleet | `fleet` | of Fleetness |
| Field Medic | `fieldMedic` | of the Field Medic |
| Lucky Find | `luckyFind` | of Lucky Finds |
| Second Wind | `secondWind` | of Second Wind |
| Opening Ward | `openingWard` | of the Opening Ward |
| Guarding | `guarding` | of Guarding |
| Vengeful | `vengeful` | of Vengeance |
| Ward Siphon | `wardSiphon` | of Siphoning |
| Last Light | `lastLight` | of the Last Light |
