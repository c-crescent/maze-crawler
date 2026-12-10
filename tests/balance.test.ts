/**
 * Balance checks (ported from tools/balance_check.py): the GDD's worked
 * examples, the sheet framework, and the §9 kill-speed targets per band,
 * computed with the real battle math on a bare board (no cover, neutral
 * triangle, before misses). `npm run balance` also prints the per-band table.
 */

import { describe, expect, it } from "vitest";
import { attackNumbers, type Board, hitsToKill, spellNumbers } from "../src/core/battle/math";
import type { Unit } from "../src/core/battle/types";
import {
  armorDefense,
  attackWeapon,
  characterStats,
  characterUnit,
  effMaxHp,
  enemyUnit,
  minionUnit,
  spellPower,
} from "../src/core/battle/units";
import { skillOdds } from "../src/core/checks/odds";
import { type CharacterId, type EnemyKind, type FormId, STATS, TUNING } from "../src/core/tuning";

const board = (...units: Unit[]): Board => ({
  map: { shape: "chamber", cols: 0, rows: 0, tiles: {} },
  units,
});
const ids = Object.keys(TUNING.characters) as CharacterId[];
const kinds: EnemyKind[] = ["brute", "skirmisher", "caster"];
const bands = Object.entries(TUNING.bandPartyLevel).map(([b, level]) => ({
  band: Number(b),
  level,
}));

/** Neutral force for both sides, so the triangle doesn't enter the targets. */
function neutral(u: Unit): Unit {
  return { ...u, force: "devotion" };
}
const hero = (id: CharacterId, level: number) => neutral(characterUnit(id, level));
const foe = (kind: EnemyKind, band: number) => neutral(enemyUnit(kind, band, "devotion", kind));
const magical = (u: Unit) => attackWeapon(u).magical;
const dmg = (a: Unit, d: Unit) => attackNumbers(board(a, d), a, d).damage;
const toKill = (a: Unit, d: Unit) => hitsToKill(dmg(a, d), d.maxHp);
function shifted(level: number, form: FormId): Unit {
  return { ...hero("feral", level), form };
}

describe("GDD worked examples", () => {
  it("§5: Obsidian's sword on a band-1 Machina construct is 15 damage, 84% hit, 2% crit (31 on a crit)", () => {
    const obsidian = characterUnit("obsidian", 1, { weapon: "swordShield" });
    obsidian.weapon = { type: "swordShield", power: 5 };
    const construct = enemyUnit("caster", 1, "machina", "c");
    construct.stats = { bru: 4, agi: 7, dom: 4, vig: 4, arc: 4 };
    construct.armor = { weight: "light", band: 1 };
    const n = attackNumbers(board(obsidian, construct), obsidian, construct);
    expect([n.damage, n.hit, n.crit, n.critDamage]).toEqual([15, 84, 2, 31]);
  });

  it("§6: the rusted gate (Brutality, Medium) is 61% at 12 and 37% at 4", () => {
    expect(skillOdds(12, "medium")).toBe(61);
    expect(skillOdds(4, "medium")).toBe(37);
  });
});

describe("§4 sheet framework", () => {
  const r = TUNING.sheetRules;
  it.each(ids)(
    "%s: stats sum to 35, growths to 200, pillar 12, lean 9, starting armor wearable",
    (id) => {
      const sheet = TUNING.characters[id];
      expect(STATS.reduce((t, st) => t + sheet.stats[st], 0)).toBe(r.statTotal);
      expect(STATS.reduce((t, st) => t + sheet.growth[st], 0)).toBe(r.growthTotal);
      expect(sheet.stats[sheet.pillar]).toBe(r.pillar);
      expect(sheet.stats[sheet.lean]).toBe(r.lean);
      const st = characterStats(id, 1);
      expect(st.vig + st.bru).toBeGreaterThanOrEqual(TUNING.armor.requirement[sheet.armor]);
    },
  );
});

describe.each(bands)("§9 targets, band $band (party level $level)", ({ band, level }) => {
  const ironclad = hero("ironclad", level);
  const marrow = hero("marrow", level);
  const sp = spellPower(level);

  it("spell power equals the band's weapon power", () => {
    expect(sp).toBe(TUNING.enemies.weaponPowerByBand[band]);
  });

  it.each(ids)("%s kills each regular in 2–4 hits (the caster mirror excepted)", (id) => {
    const u = hero(id, level);
    for (const kind of kinds) {
      const e = foe(kind, band);
      if (magical(u) && magical(e)) continue; // high Arcana resists magic (§9)
      expect(toKill(u, e), `${kind}`).toBeGreaterThanOrEqual(2);
      expect(toKill(u, e), `${kind}`).toBeLessThanOrEqual(4);
    }
  });

  it("physical regulars need 3+ hits on the Marrow (Brutes to band 3), 2+ otherwise", () => {
    for (const kind of ["brute", "skirmisher"] as const) {
      const want = kind === "brute" && band <= 3 ? 3 : 2;
      expect(toKill(foe(kind, band), marrow), kind).toBeGreaterThanOrEqual(want);
    }
  });

  it("every regular needs 4+ hits on the Ironclad; Casters are fastest; physical ones need 10 or fewer", () => {
    const hits = Object.fromEntries(kinds.map((k) => [k, toKill(foe(k, band), ironclad)]));
    for (const k of kinds) expect(hits[k], k).toBeGreaterThanOrEqual(4);
    expect(hits.caster).toBeLessThan(Math.min(hits.brute ?? 0, hits.skirmisher ?? 0));
    expect(Math.max(hits.brute ?? 0, hits.skirmisher ?? 0)).toBeLessThanOrEqual(10);
  });

  it("Heavy Blows (1 AP) kill Skirmishers and Casters in 2 hits and Brutes in 2–3, with and without full Momentum", () => {
    for (const kind of kinds) {
      for (const pressure of [0, TUNING.ironclad.pressureCap]) {
        const u = { ...ironclad, subclass: true, pressure };
        const hits = toKill(u, foe(kind, band));
        expect(hits, `${kind} at ${pressure} Pressure`).toBeGreaterThanOrEqual(2);
        expect(hits, `${kind} at ${pressure} Pressure`).toBeLessThanOrEqual(
          kind === "brute" ? 3 : 2,
        );
      }
    }
  });

  it("the Vent is below a Heavy Blow, and a full-Pressure Piston Strike never one-shots a Brute", () => {
    for (const kind of kinds) {
      const e = foe(kind, band);
      const vent = spellNumbers(board(ironclad, e), ironclad, e, {
        power: sp + ironclad.stats.bru,
        kind: "physical",
      }).damage;
      expect(vent, kind).toBeLessThan(dmg(ironclad, e));
    }
    const brute = foe("brute", band);
    const t = TUNING.ironclad;
    const piston = spellNumbers(board(ironclad, brute), ironclad, brute, {
      power: sp + ironclad.stats.bru + t.piston.perPressure * t.pressureCap,
      kind: "physical",
    }).damage;
    expect(piston).toBeLessThan(brute.maxHp);
  });

  it("the bear and wolf kill each regular in 2–4 hits; physical regulars need 4+ hits on the bear", () => {
    for (const form of ["bear", "wolf"] as const) {
      const f = shifted(level, form);
      for (const kind of kinds) {
        const e = foe(kind, band);
        const k = toKill(f, e);
        expect(k, `${form} on ${kind}`).toBeGreaterThanOrEqual(2);
        expect(k, `${form} on ${kind}`).toBeLessThanOrEqual(4);
        if (form === "bear" && !magical(e)) {
          expect(hitsToKill(dmg(e, f), effMaxHp(f)), `${kind} on the bear`).toBeGreaterThanOrEqual(
            4,
          );
        }
      }
    }
  });

  it("a Drain deals less than the Marrow's expected Focus attack on physical regulars", () => {
    for (const kind of ["brute", "skirmisher"] as const) {
      const e = foe(kind, band);
      const t = TUNING.marrow.drain;
      const drain = spellNumbers(board(marrow, e), marrow, e, {
        power: sp + marrow.stats.dom,
        kind: "magical",
        percent: t.percent,
      }).damage;
      const n = attackNumbers(board(marrow, e), marrow, e);
      expect(drain * 100, kind).toBeLessThan(n.damage * n.hit);
    }
  });

  it("the Stalker's ambush crit stays under 100% without crit gear", () => {
    const stalker = hero("stalker", level);
    expect(
      attackNumbers(board(stalker), stalker, foe("brute", band)).crit + TUNING.stalker.ambushCrit,
    ).toBeLessThan(100);
  });

  it("no minion buffed by the Dreadlord one-shots a regular", () => {
    for (const kind of ["zombie", "skeleton"] as const) {
      const m = neutral(minionUnit(kind, level, "marrow", "m"));
      for (const ek of kinds) {
        const e = foe(ek, band);
        // Next to its Marrow: +2 damage (its +2 defense doesn't matter here).
        const d = attackNumbers(board(m, { ...marrow, pos: m.pos }, e), m, e).damage;
        expect(d, `${kind} on ${ek}`).toBeLessThan(e.maxHp);
      }
    }
  });
});

describe("action economy (balance pass 2026-12-10)", () => {
  it("only Piston Strike and Raise cost more than 1 AP, and nothing costs 3", () => {
    const t = TUNING;
    const costs: Record<string, number> = {
      attack: t.ap.attack,
      heavyBlow: t.ironclad.heavyBlowAp,
      piston: t.ironclad.piston.ap,
      haul: t.ironclad.haul.ap,
      bulwark: t.ironclad.bulwark.ap,
      pinningShot: t.feral.pinningShot.ap,
      snare: t.feral.snare.ap,
      roar: t.feral.roar.ap,
      pounce: t.feral.pounce.ap,
      bloom: t.feral.bloom.ap,
      purify: t.feral.purify.ap,
      drain: t.marrow.drain.ap,
      hexOfRot: t.marrow.hexOfRot.ap,
      bloodWard: t.marrow.bloodWard.ap,
      graveGrasp: t.marrow.graveGrasp.ap,
      raise: t.marrow.raiseAp,
    };
    const dear = Object.keys(costs).filter((k) => (costs[k] ?? 0) > 1);
    expect(dear.sort()).toEqual(["piston", "raise"]);
    expect(Math.max(...Object.values(costs))).toBeLessThan(3);
  });
});

describe.each(bands)("a full enemy turn (3 attacks), band $band", ({ band, level }) => {
  it("never kills a full-HP frontline character (Ironclad and Justiciar; Obsidian and the Ravager at band 1)", () => {
    const tanks: CharacterId[] =
      band <= 1 ? ["ironclad", "obsidian", "justiciar", "ravager"] : ["ironclad", "justiciar"];
    for (const id of tanks) {
      for (const kind of kinds) {
        const u = hero(id, level);
        const e = foe(kind, band);
        const hit = attackNumbers(board(e, u), e, u).damage;
        expect(hit * TUNING.ap.perTurn, `${kind} on ${id}`).toBeLessThan(u.maxHp);
      }
    }
  });
});

describe.each(bands)(
  "magic against armor (balance pass 2026-12-10), band $band",
  ({ band, level }) => {
    const magical = ids.filter((id) => attackWeapon(hero(id, level)).magical);
    const physical = ids.filter((id) => !attackWeapon(hero(id, level)).magical);
    const brute = foe("brute", band);

    it("magical attackers kill a Brute in 2 hits and out-damage every physical attacker (Heavy Blows included)", () => {
      expect(magical.length).toBeGreaterThan(0);
      const bestPhysical = Math.max(
        ...physical.map((id) => dmg({ ...hero(id, level), subclass: true }, brute)),
      );
      for (const id of magical) {
        expect(toKill(hero(id, level), brute), id).toBe(2);
        expect(dmg(hero(id, level), brute), id).toBeGreaterThan(bestPhysical);
      }
    });

    it("physical attackers still beat magical ones against a Caster", () => {
      const caster = foe("caster", band);
      const worstPhysical = Math.min(...physical.map((id) => dmg(hero(id, level), caster)));
      for (const id of magical)
        expect(dmg(hero(id, level), caster), id).toBeLessThan(worstPhysical);
    });

    it("Casters are the fastest regular on every Medium or Heavy character (the Penitent's Arcana excepted)", () => {
      for (const id of ids) {
        const armor = TUNING.characters[id].armor;
        if (armor === "light" || id === "penitent") continue;
        const u = hero(id, level);
        const hits = (k: EnemyKind) =>
          hitsToKill(attackNumbers(board(foe(k, band), u), foe(k, band), u).damage, u.maxHp);
        expect(hits("caster"), id).toBeLessThanOrEqual(Math.min(hits("brute"), hits("skirmisher")));
      }
    });
  },
);

describe("enemy armor", () => {
  it("Light armor is 4 at band 1, Medium 6, Heavy 8 (GDD §8)", () => {
    expect([armorDefense("light", 1), armorDefense("medium", 1), armorDefense("heavy", 1)]).toEqual(
      [4, 6, 8],
    );
  });
});

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env;
if (env?.BALANCE_REPORT) {
  it("prints the balance report", () => {
    const lines: string[] = [];
    for (const { band, level } of bands) {
      lines.push(`== Band ${band}: party level ${level}, spell power ${spellPower(level)} ==`);
      for (const id of TUNING.m1Party) {
        const u = hero(id, level);
        lines.push(
          `  ${id.padEnd(10)} ${STATS.map((s) => `${s} ${String(u.stats[s]).padStart(2)}`).join(" ")}  HP ${u.maxHp}`,
        );
      }
      for (const kind of kinds) {
        const e = foe(kind, band);
        const you = ids.map((id) => {
          const u = hero(id, level);
          return `${id.slice(0, 4)} ${String(dmg(u, e)).padStart(2)}/${toKill(u, e)}h`;
        });
        lines.push(
          `  ${kind.padEnd(10)} HP ${String(e.maxHp).padStart(2)}  you hit it (dmg/hits): ${you.join(" ")}`,
        );
        const it = TUNING.m1Party.map((id) => {
          const u = hero(id, level);
          const n = attackNumbers(board(e, u), e, u);
          return `${id.slice(0, 4)} ${String(n.damage).padStart(2)} dmg ${String(n.hit).padStart(3)}% ${hitsToKill(n.damage, u.maxHp)}h`;
        });
        lines.push(`  ${"".padEnd(10)}        it hits the M1 trio: ${it.join(" | ")}`);
      }
      lines.push("");
    }
    console.log(lines.join("\n"));
  });
}
