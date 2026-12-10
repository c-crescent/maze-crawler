#!/usr/bin/env python3
"""Maze Crawler balance check.

Applies the GDD formulas (§4 progression, §5 combat, §6 skill checks, §8 armor,
§9 enemy baselines) to the draft numbers and checks them against the targets.
Every number is a _draft_ placeholder; in M1 these knobs move to tuning.ts and
the checks become Vitest tests.

Run: python3 tools/balance_check.py        (tables + checks; M1 trio stat lines)
     python3 tools/balance_check.py -a     (stat lines for all 12)
     python3 tools/balance_check.py -q     (checks only)
Exit code is non-zero if any check fails.
"""
import math
import sys

# ---------------------------------------------------------------- tuning knobs
HIT_BASE = 75          # §5 hit % base
HIT_PER_POINT = 3      # §5 hit % per point of stat difference
HIT_MIN, HIT_MAX = 5, 100
CRIT_AGI_DIV = 2       # §5 crit % = weapon crit + Agility / 2
TRIANGLE_HIT, TRIANGLE_DMG = 15, 1.2
HP_PER_VIGOR = 2       # §4 max HP = base HP + 2 x Vigor (Vigor gives HP only)
SKILL_BASE, SKILL_PER_POINT = 40, 3     # §6
SKILL_TIERS = {"Easy": 0, "Medium": 15, "Hard": 30, "Deadly": 45}
ARMOR_HIT_PENALTY = {"Light": 0, "Medium": 5, "Heavy": 10}   # §8
ARMOR_REQ = {"Light": 0, "Medium": 10, "Heavy": 17}          # Vigor + Brutality
ARMOR_STEP = {"Light": 0, "Medium": 2, "Heavy": 4}   # §8: physical defense = 2 + 2 x band + step; no magical
FORM_HIDE = {"Bear": "Heavy", "Wolf": "Medium", "Stag": "Light"}   # §8 natural hides (forms ignore gear)
STAT_TOTAL_L1 = 35     # §4 level-1 stat total
GROWTH_TOTAL = 200     # §4 growth % total
BAND_PARTY_LEVEL = {1: 2, 2: 5, 3: 10, 4: 15}   # expected party level per band
WEAPON_POWER = {1: 5, 2: 6, 3: 8, 4: 10}        # player and enemy weapons by band
BRUTE_WEAPON_POWER = {1: 4, 2: 4, 3: 4, 4: 6}   # Brutes hit lighter (§9)
ABILITY_POWER = 5      # assumed magical power for caster basic attacks
# Ironclad kit (characters.md #1)
HEAVY_BLOW_BONUS = 4      # Heavy Blows: 3 AP, weapon power + Brutality + 4
MOMENTUM_MAX = 2          # Juggernaut Momentum: +1 attack power per 3 Pressure, +2 at most
PRESSURE_CAP = 6
PISTON_PER_PRESSURE = 2   # Piston Strike: spell power + Brutality + 2 x Pressure
# Feral Skinchanger forms (characters.md #5): stat changes, attack stat. Forms ignore all gear.
FORMS = {
    "Bear": dict(mods=dict(Bru=2, Vig=4, Agi=-2), stat="Bru"),
    "Wolf": dict(mods=dict(Agi=2), stat="Agi"),
    "Stag": dict(mods=dict(Arc=4), stat="Bru"),
}
# Marrow Dreadlord (characters.md #9)
PROXIMITY_DMG = PROXIMITY_DEF = 2
# Stalker Blur (characters.md #8)
AMBUSH_CRIT = 60


def spell_power(level):
    """§5 spell power: 5 + level / 3 (matches weapon power per band). Forms and
    minions have no gear, so their attacks use it too."""
    return 5 + level // 3

STATS = ["Bru", "Agi", "Dom", "Vig", "Arc"]

# Drafted sheets: level-1 stats, growth %, base HP, Move, starting armor.
CHARACTERS = {   # stats/growth order: Bru, Agi, Dom, Vig, Arc
    "Ironclad":   dict(stats=[12, 5, 4, 9, 5],  growth=[65, 30, 20, 60, 25], base_hp=22, move=3, armor="Heavy",  weapon="Gauntlets"),
    "Pyreman":    dict(stats=[5, 12, 9, 5, 4],  growth=[25, 65, 60, 25, 25], base_hp=16, move=4, armor="Medium", weapon="Rifle"),
    "Rustmancer": dict(stats=[5, 4, 9, 5, 12],  growth=[20, 25, 60, 30, 65], base_hp=14, move=4, armor="Light",  weapon="Wand"),
    "Ravager":    dict(stats=[12, 9, 5, 5, 4],  growth=[65, 60, 20, 35, 20], base_hp=22, move=4, armor="Heavy",  weapon="Claws"),
    "Feral":      dict(stats=[9, 12, 5, 5, 4],  growth=[60, 65, 25, 25, 25], base_hp=16, move=5, armor="Medium", weapon="Bow"),
    "Augur":      dict(stats=[4, 6, 9, 4, 12],  growth=[15, 35, 60, 25, 65], base_hp=14, move=4, armor="Light",  weapon="Focus"),
    "Obsidian":   dict(stats=[12, 5, 9, 5, 4],  growth=[65, 20, 60, 35, 20], base_hp=22, move=3, armor="Heavy",  weapon="Sword & Shield"),
    "Stalker":    dict(stats=[9, 12, 5, 4, 5],  growth=[60, 65, 25, 20, 30], base_hp=16, move=5, armor="Medium", weapon="Bow"),
    "Marrow":     dict(stats=[4, 5, 9, 5, 12],  growth=[15, 30, 60, 30, 65], base_hp=14, move=4, armor="Light",  weapon="Focus"),
    "Justiciar":  dict(stats=[12, 4, 5, 9, 5],  growth=[65, 20, 30, 60, 25], base_hp=22, move=2, armor="Heavy",  weapon="Sword & Shield"),
    "Penitent":   dict(stats=[5, 12, 4, 5, 9],  growth=[25, 65, 20, 30, 60], base_hp=16, move=5, armor="Medium", weapon="Daggers"),
    "Zealot":     dict(stats=[9, 5, 5, 4, 12],  growth=[60, 25, 25, 25, 65], base_hp=14, move=4, armor="Light",  weapon="Staff"),
}
M1_PARTY = ["Ironclad", "Feral", "Marrow"]   # defenders used for the "regular kills you" targets

# §8: which stat a weapon type adds to power. Magical types use Dominion vs Arcana.
MAGICAL_TYPES = {"Wand", "Focus", "Tome"}
AGILITY_TYPES = {"Rifle", "Dual Pistols", "Daggers"}   # everything else physical adds Brutality
# §8 weapon crit and hit modifier by type (M1 stand-ins; types not listed are crit 0, hit 0).
WEAPON_STATS = {
    "Gauntlets": dict(crit=5, hit=5),
    "Warhammer": dict(crit=10, hit=-10),
    "Claws":     dict(crit=10, hit=0),
    "Bow":       dict(crit=5, hit=0),
    "Focus":     dict(crit=0, hit=5),
}


def weapon_stats(weapon):
    return WEAPON_STATS.get(weapon, dict(crit=0, hit=0))

# All 12: pillar, lean, starting armor (for the lean-template armor check).
ROSTER = {
    "Ironclad": ("Bru", "Vig", "Heavy"),   "Pyreman": ("Agi", "Dom", "Medium"),
    "Rustmancer": ("Arc", "Dom", "Light"), "Ravager": ("Bru", "Agi", "Heavy"),
    "Feral": ("Agi", "Bru", "Medium"),     "Augur": ("Arc", "Dom", "Light"),
    "Obsidian": ("Bru", "Dom", "Heavy"),   "Stalker": ("Agi", "Bru", "Medium"),
    "Marrow": ("Arc", "Dom", "Light"),     "Justiciar": ("Bru", "Vig", "Heavy"),
    "Penitent": ("Agi", "Arc", "Medium"),  "Zealot": ("Arc", "Bru", "Light"),
}
TEMPLATE_PILLAR, TEMPLATE_LEAN = 12, 9

ENEMY_ARCHETYPES = {   # pillar, lean, armor, magical attacks
    "Brute": ("Bru", "Vig", "Heavy", False),
    "Skirmisher": ("Agi", "Bru", "Medium", False),
    "Caster": ("Arc", "Dom", "Light", True),
}
ENEMY_WEAPON = {"Brute": "Warhammer", "Skirmisher": "Bow", "Caster": "Focus"}   # TECH.md M1
ENEMY_MOVE = {"Brute": 3, "Skirmisher": 4, "Caster": 4}

# ---------------------------------------------------------------- formulas
def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def character(name, level):
    c = CHARACTERS[name]
    st = {s: b + math.floor(g * (level - 1) / 100)       # Fixed growth mode
          for s, b, g in zip(STATS, c["stats"], c["growth"])}
    st.update(HP=c["base_hp"] + HP_PER_VIGOR * st["Vig"], Armor=c["armor"],
              armor_band=1 + level // 4,   # TECH.md M1 stand-in: Light = 4 + 2 x (level / 4)
              magical=c["weapon"] in MAGICAL_TYPES,
              power_stat="Agi" if c["weapon"] in AGILITY_TYPES else "Bru", name=name,
              weapon=c["weapon"])
    return st


def enemy(kind, band):
    pillar, lean, armor, magical = ENEMY_ARCHETYPES[kind]
    st = {s: 4 + (band - 1) for s in STATS}
    st[pillar] = 10 + 3 * (band - 1)
    st[lean] = 7 + 2 * (band - 1)
    base_hp = 8 if kind == "Brute" else 12   # §9: Heavy armor raises Brutes' defense
    st.update(HP=base_hp + 2 * (band - 1) + HP_PER_VIGOR * st["Vig"], Armor=armor,
              armor_band=band, magical=magical, name=kind, weapon=ENEMY_WEAPON[kind])
    return st


def weapon_power(unit, band):
    if unit["name"] == "Brute":
        return BRUTE_WEAPON_POWER[band]
    return WEAPON_POWER[band]


def attack_power(unit, band):
    """Basic attack power: the Ironclad's Heavy Blows add HEAVY_BLOW_BONUS."""
    return weapon_power(unit, band) + (HEAVY_BLOW_BONUS if unit["name"] == "Ironclad" else 0)


def armor_defense(weight, band):
    """§8: Light 2 + 2 x band, Medium +2, Heavy +4."""
    return 2 + 2 * band + ARMOR_STEP[weight]


def phys_def(u):
    """Armor physical defense only. Forms use their hide; summons get none."""
    weight = u.get("hide") if u.get("gearless") else u["Armor"]
    return armor_defense(weight, u["armor_band"]) if weight else 0


def mag_def(u):
    """Arcana only: armor never adds magical defense."""
    return u["Arc"]


def attack(att, dfn, power, triangle=0):
    """Return (damage, hit %, crit %). triangle: +1 advantage, -1 disadvantage, 0 neutral."""
    if att["magical"]:
        dmg = max(1, power + att["Dom"] - mag_def(dfn))
        hit = HIT_BASE + HIT_PER_POINT * (att["Arc"] - dfn["Agi"])
    else:
        dmg = max(1, power + att[att.get("power_stat", "Bru")] - phys_def(dfn))
        hit = HIT_BASE + HIT_PER_POINT * (att["Agi"] - dfn["Agi"])
    if triangle:
        dmg = dmg * (TRIANGLE_DMG if triangle > 0 else 2 - TRIANGLE_DMG)
        hit += TRIANGLE_HIT * triangle
    ws = weapon_stats(att.get("weapon"))   # forms and minions have no weapon: crit 0, hit 0
    penalty = 0 if dfn.get("gearless") else ARMOR_HIT_PENALTY[dfn["Armor"]]   # hides carry no penalty
    hit = clamp(hit + ws["hit"] + penalty, HIT_MIN, HIT_MAX)
    return math.floor(dmg), hit, ws["crit"] + att["Agi"] // CRIT_AGI_DIV


def form(level, name):
    st = character("Feral", level)
    for s_, v in FORMS[name]["mods"].items():
        st[s_] += v
    st.update(HP=st["HP"] + HP_PER_VIGOR * FORMS[name]["mods"].get("Vig", 0), Armor="Light",
              magical=False, power_stat=FORMS[name]["stat"], name=name, gearless=True,
              hide=FORM_HIDE[name])
    return st


def minion(kind, L):
    if kind == "Zombie":
        st = dict(HP=10 + L, Bru=4 + L // 2, Vig=3 + L // 2, Agi=2 + L // 4, Arc=2 + L // 4, power_stat="Bru")
    else:
        st = dict(HP=6 + L, Bru=3, Vig=2 + L // 4, Agi=5 + L // 2, Arc=2 + L // 4, power_stat="Agi")
    st.update(Dom=0, Armor="Light", magical=False, name=kind, gearless=True)
    return st


def hits_to_kill(dmg, hp):
    return math.ceil(hp / dmg)


def skill(stat, tier):
    return clamp(SKILL_BASE + SKILL_PER_POINT * stat - SKILL_TIERS[tier], 5, 100)


# ---------------------------------------------------------------- checks
FAILS = []


def check(ok, msg):
    if not ok:
        FAILS.append(msg)


def run_checks():
    # GDD §5 worked example: Obsidian (Bru 12, Agi 5, sword 5) vs Machina construct
    # (band 1 Light armor = 4, Agi 7), Umbra over Machina.
    obs = dict(Bru=12, Agi=5, Vig=9, Arc=4, Dom=9, Armor="Heavy", magical=False)
    construct = dict(Vig=4, Agi=7, Arc=4, Armor="Light", armor_band=1)
    d, h, c = attack(obs, construct, 5, triangle=+1)
    check((d, h, c) == (15, 84, 2), f"GDD §5 example: got dmg {d}, hit {h}, crit {c}; want 15, 84, 2")
    check(math.floor(13 * 1.2 * 2) == 31, "GDD §5 example crit damage should be 31")
    # GDD §6 worked example: rusted gate, Brutality, Medium.
    check(skill(12, "Medium") == 61 and skill(4, "Medium") == 37, "GDD §6 skill example (61% / 37%)")

    # §4 framework: drafted sheets sum to the totals.
    for n, c in CHARACTERS.items():
        check(sum(c["stats"]) == STAT_TOTAL_L1, f"{n}: level-1 stats sum to {sum(c['stats'])}, want {STAT_TOTAL_L1}")
        check(sum(c["growth"]) == GROWTH_TOTAL, f"{n}: growths sum to {sum(c['growth'])}, want {GROWTH_TOTAL}")
        st = character(n, 1)
        check(st["Vig"] + st["Bru"] >= ARMOR_REQ[c["armor"]], f"{n}: can't wear starting {c['armor']} armor")

    # Every sheet's pillar is 12 and its lean 9 (characters.md).
    for n, (p, l, _) in ROSTER.items():
        st = character(n, 1)
        check(st[p] == TEMPLATE_PILLAR and st[l] == TEMPLATE_LEAN, f"{n}: pillar {p} should be 12 and lean {l} 9")

    # §9 kill-speed targets, per band, neutral triangle, before misses.
    for b, lvl in BAND_PARTY_LEVEL.items():
        party = [character(n, lvl) for n in CHARACTERS]
        marrow, ironclad = character("Marrow", lvl), character("Ironclad", lvl)
        iron_hits = {}
        for kind in ENEMY_ARCHETYPES:
            e = enemy(kind, b)
            for u in party:   # a same-band regular dies in 2-3 player hits (4 allowed off-matchup)
                if u["magical"] and e["magical"]:
                    continue  # caster mirror is deliberate: high Arcana resists magical (§9)
                k = hits_to_kill(attack(u, e, attack_power(u, b))[0], e["HP"])
                check(2 <= k <= 4, f"band {b}: {u['name']} kills {kind} in {k} hits, want 2-4")
            if not e["magical"]:   # a regular kills the back line in ~3 hits (2 at minimum)
                k = hits_to_kill(attack(e, marrow, weapon_power(e, b))[0], marrow["HP"])
                want = 3 if (kind == "Brute" and b <= 3) else 2
                check(k >= want, f"band {b}: {kind} kills Marrow in {k} hits, want >= {want}")
            k = hits_to_kill(attack(e, ironclad, weapon_power(e, b))[0], ironclad["HP"])
            check(k >= 4, f"band {b}: {kind} kills Ironclad in {k} hits, want >= 4")
            iron_hits[kind] = k
        # §8: armor gives no magical defense, so Casters are the Ironclad's counter;
        # physical regulars still get through him in 10 hits or fewer.
        phys = [iron_hits[k] for k in ("Brute", "Skirmisher")]
        check(iron_hits["Caster"] < min(phys), f"band {b}: Casters should kill the Ironclad fastest {iron_hits}")
        check(max(phys) <= 10, f"band {b}: physical regulars need > 10 hits on the Ironclad {iron_hits}")

        # §5: spell power at the expected level equals weapon power for the band.
        wp, sp = WEAPON_POWER[b], spell_power(lvl)
        check(sp == wp, f"band {b}: spell power {sp} at level {lvl} != weapon power {wp}")
        # Ironclad kit: Heavy Blows kill every regular in exactly 2 hits, with or without
        # Momentum; Vent (spell power + Brutality) is below a Heavy Blow; a full-Pressure
        # Piston Strike never one-shots a same-band Brute.
        for kind in ENEMY_ARCHETYPES:
            e = enemy(kind, b)
            for mom in (0, MOMENTUM_MAX):
                blow = attack(ironclad, e, attack_power(ironclad, b) + mom)[0]
                k = hits_to_kill(blow, e["HP"])
                check(k == 2, f"band {b}: Heavy Blow (+{mom} Momentum) kills {kind} in {k} hits, want 2")
            vent = max(1, sp + ironclad["Bru"] - phys_def(e))
            blow = attack(ironclad, e, attack_power(ironclad, b))[0]
            check(vent < blow, f"band {b}: Vent ({vent}) should be below a Heavy Blow ({blow}) on {kind}")
        brute = enemy("Brute", b)
        piston = max(1, sp + ironclad["Bru"] + PISTON_PER_PRESSURE * PRESSURE_CAP - phys_def(brute))
        check(piston < brute["HP"], f"band {b}: full-Pressure Piston ({piston}) one-shots a Brute ({brute['HP']} HP)")

        # Feral forms: bear and wolf kill a same-band regular in 2-4 hits;
        # the bear takes 4+ hits from physical regulars (Casters are its weakness).
        for fname in ("Bear", "Wolf"):
            f = form(lvl, fname)
            for kind in ENEMY_ARCHETYPES:
                e = enemy(kind, b)
                k = hits_to_kill(attack(f, e, spell_power(lvl))[0], e["HP"])
                check(2 <= k <= 4, f"band {b}: {fname} kills {kind} in {k} hits, want 2-4")
                if fname == "Bear" and not e["magical"]:
                    k = hits_to_kill(attack(e, f, weapon_power(e, b))[0], f["HP"])
                    check(k >= 4, f"band {b}: {kind} kills the bear in {k} hits, want >= 4")

        # Marrow: a drain deals less than the basic attack's expected damage (physical regulars);
        # no buffed minion one-shots a same-band regular.
        for kind in ("Brute", "Skirmisher"):
            e = enemy(kind, b)
            d, h, _ = attack(marrow, e, wp)
            drain = max(1, (sp + marrow["Dom"] - mag_def(e)) // 2)
            check(drain < d * h / 100, f"band {b}: drain ({drain}) >= Marrow's expected attack on {kind} ({d * h / 100:.1f})")
        # Stalker: ambush crit stays under 100% without crit gear (basic Bow crit only).
        stalker = character("Stalker", lvl)
        amb = weapon_stats("Bow")["crit"] + stalker["Agi"] // CRIT_AGI_DIV + AMBUSH_CRIT
        check(amb < 100, f"band {b}: Stalker ambush crit {amb}% reaches Red Crit without gear")
        for mk in ("Zombie", "Skeleton"):
            m = minion(mk, lvl)
            for kind in ENEMY_ARCHETYPES:
                e = enemy(kind, b)
                d = attack(m, e, spell_power(lvl))[0] + PROXIMITY_DMG
                check(d < e["HP"], f"band {b}: buffed {mk} one-shots {kind} ({d} vs {e['HP']} HP)")


# ---------------------------------------------------------------- report
def report():
    for b, lvl in BAND_PARTY_LEVEL.items():
        print(f"== Band {b}: party level {lvl}, weapon power {WEAPON_POWER[b]} ==")
        party = [character(n, lvl) for n in CHARACTERS]
        for u in party:
            if u["name"] not in M1_PARTY and "-a" not in sys.argv:
                continue
            print(f"  {u['name']:10} " + " ".join(f"{s} {u[s]:>2}" for s in STATS) + f"  HP {u['HP']}")
        for kind in ENEMY_ARCHETYPES:
            e = enemy(kind, b)
            row = []
            for u in party:
                d, h, _ = attack(u, e, attack_power(u, b))
                row.append(f"{u['name'][:4]} {d:>2}/{hits_to_kill(d, e['HP'])}h")
            print(f"  {kind:10} HP {e['HP']:>2}  you hit it (dmg/hits): " + " ".join(row))
            row = []
            for u in [x for x in party if x["name"] in M1_PARTY]:
                d, h, _ = attack(e, u, weapon_power(e, b))
                row.append(f"{u['name'][:4]} {d:>2} dmg {h:>3}% {hits_to_kill(d, u['HP'])}h")
            print(f"  {'':10}        it hits the M1 trio: " + " | ".join(row))
        print()


if __name__ == "__main__":
    if "-q" not in sys.argv:
        report()
    run_checks()
    if FAILS:
        print("FAILED:\n  " + "\n  ".join(FAILS))
        sys.exit(1)
    print("All checks pass.")
