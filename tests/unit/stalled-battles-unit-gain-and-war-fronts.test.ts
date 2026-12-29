// Stalled battles, a host gained in a province, war fronts, enemy stand-offs and the max-HP resync
// (src/engine/battle/stalled-battles-and-beaten-guards.ts, hosts-gained-in-a-province.ts,
// war-fronts-and-enemy-stand-offs.ts and syncAllMaxHp in heroes/experience-skill-rises-and-earned-hp.ts), called
// directly on the engine's modules on the middle of a bot world cleared for each
// case (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts): realms 0 and 1 at war, 0 and 2
// allied, 1 and 2 at peace.
// - erodeGuardSurvivors: each survivor of a beaten guard flees as mercenaries, loses heart and drops a grade (a Green
//   one disbands), or holds, on the dice; each is told once, naming the host that beat them (with fixed dice), and a
//   property: every survivor has exactly one fate.
// - resolveStalledBattles, staged: nothing to resume; a contest between realms now at peace lapses; a veiled host
//   suspends it; a lone host secures unowned or enemy ground but never an ally's; an enemy garrison still to be beaten;
//   two warring hosts fight once each, the invader spending a point; a neutral guard pressed again, and an attacker
//   repelled by it who retreats or is pinned. On a third realm's land the winner, either side, leaves it to its owner,
//   unless he is at war with it (R-165, the battle stood in), and then not while its garrison still stands: it stays
//   contested, and the next phase's sweep has him storm the garrison.
// - resolveUnitGainInProvince, staged: nothing to settle; an ally's or a neutral realm's province is not taken; empty
//   ground is taken at once (and remembered when it was a realm's); a host a Defend general would answer waits for
//   the Defend step, once; an enemy garrison is stormed; a host of a Good realm standing in its ally's province joins
//   its defence, allies neither Good not (R-277); a leaderless neutral garrison fights on. A Divine realm's garrison
//   overwhelmed as its holy province falls leaves no grave, and a line says so (R-303, the battle stood in).
// - warFrontThreats and flagEnemyStandoffs (properties): exactly the hosts that stand on enemy ground or beside an enemy
//   host, and exactly the provinces where two warring realms' armed, unveiled forces stand.
// - resolveWarFronts, staged: a host on undefended enemy ground since the turn began takes it at the end of Spring;
//   not where the province was fought over already, or once he has gone; two hosts on ground nobody owns, the stronger
//   attacks; on a third realm's land they fight each other and the owner keeps it.
// - syncAllMaxHp (a property): every living hero's maximum HP is brought in line, each change told once; a second pass
//   finds nothing. And a rise, in a province or in none, is told to his realm alone, its fact naming it (R-117); a
//   hero of no realm's to none, nobody's deed.
// Level 1 (unit): each function is called on a context made in the test; nothing else of the turn runs. The balance
// matrix runs all of them, but never the war front's battle, a leaderless neutral garrison fighting on, a repelled
// attacker's retreat, a contest between realms at peace, or a lone host on an ally's ground (V8 block coverage).
// - The hosts and the defenders the lines name where no matrix game goes (the battle stood in): a guard
//   "(wandering)" and a leaderless garrison throwing a stalled battle's attacker back, who breaks off and retreats, or
//   a leaderless garrison beaten again whose survivors, commanderless, still contest the province; war
//   coming to shared ground; a host gained beating a leaderless garrison whose survivors hold, or a third realm's column
//   while the garrison never fought; a beaten guard's survivors with no guard to name and a victor "(wandering)". Each
//   with the host led and leaderless, its words read whole. A
//   stalled battle's winner whose realm has no name, held off by the beaten side's hulls left ashore: the hold names
//   his host.
// - The lines no game reaches in the three files, each read whole or by
//   the value it writes: a hero fallen beside the defence's commander, hulls ashore, a garrison falling in, a guard
//   slain before the battle, a stalled retreat's ground, the guard's count and intel, merit and an Evil conquest, a
//   naval split's lines and their phase, a war front's realms, its second column and its one province.
// - A province claimed with no defender left is not contested, though the battle had pinned the
//   survivors who then fled (a stalled battle, a host gained); a host of a realm at war with him there keeps it so.
// - A garrison company the raiser's Control Undead turns (the battle stood in) stands in his host alone, and is not
//   told as overrun; a garrison that throws the raiser back keeps the companies left standing, not those that fell.
// - A war front's second column assaults in its turn once the first is thrown back and the fight is
//   settled, not left hanging.
import '../lib/the-whole-engine.ts';
import fc from 'fast-check';
import { describe, expect, test, vi } from 'vitest';
import {
  allText,
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  points,
  quietEngineLog,
  withDice,
  type Board,
  type Character,
  type Province,
  type TurnContext,
  type Unit,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { timeLimitForPropertyRuns } from '../lib/time-limits.ts';

// fast-check's run count (tests/setup/fast-check.ts): 100, or 1,000 under KC_FULL. Each property's time limit is 50
// ms an input, so npm test's 100 keep Vitest's 5 s and KC_FULL's 1,000 get 50 s (tests/lib/time-limits.ts).
const RUNS = fc.readConfigureGlobal().numRuns ?? 100;

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
// (the engine's own modules, fresh with it)
const { theWordsOf: theWordsOfAsItsModuleExportsIt } = await import('../../src/views/prose/the-words-of-each-line.ts');
const theHostsGained = await import('../../src/engine/battle/hosts-gained-in-a-province.ts');
const { resolveStalledBattles: resolveStalledBattlesAsItsModuleExportsIt } =
  await import('../../src/engine/battle/stalled-battles-and-beaten-guards.ts');
const theWarFronts = await import('../../src/engine/battle/war-fronts-and-enemy-stand-offs.ts');
const { syncAllMaxHp: syncAllMaxHpAsItsModuleExportsIt } =
  await import('../../src/engine/heroes/experience-skill-rises-and-earned-hp.ts');
const { computeMaxHp: computeMaxHpAsItsModuleExportsIt } = await import('../../src/engine/heroes/skills-and-hp.ts');
const { QUALITY_TIERS: theQualityTiers } = await import('../../src/engine/army-tables.ts');
/** A line's words: its words, or a fact's, which the views write (theWordsOf, src/views/prose/). */
const theWordsOf = theWordsOfAsItsModuleExportsIt as unknown as (fact: unknown) => string;
const wordsOf = (line: unknown): string => (typeof line === 'string' ? line : theWordsOf(line));
const WORLD = botWorld(engine, 3, { cols: 12, rows: 8 }, { seaPct: 20 });
const PH = 2;
const erodeGuardSurvivors = theHostsGained.erodeGuardSurvivors as unknown as (
  tc: TurnContext,
  guard: { name: string } | null,
  prov: Province,
  survivors: Unit[],
  emit: (l: unknown) => void,
  victor?: string,
) => Unit[];
const resolveStalledBattles = resolveStalledBattlesAsItsModuleExportsIt as unknown as (
  tc: TurnContext,
  ph: number,
  onlyProvId?: number,
  freshWar?: boolean,
) => void;
const resolveUnitGainInProvince = theHostsGained.resolveUnitGainInProvince as unknown as (
  tc: TurnContext,
  c: Character,
  prov: Province,
  ph: number,
) => boolean;
const warFrontThreats = theWarFronts.warFrontThreats as unknown as (
  tc: TurnContext,
) => { c: Character; prov: Province; onEnemyLand: boolean; facesEnemyHost: boolean }[];
const flagEnemyStandoffs = theWarFronts.flagEnemyStandoffs as unknown as (
  tc: TurnContext,
  except?: Set<number> | null,
) => void;
const resolveWarFronts = theWarFronts.resolveWarFronts as unknown as (tc: TurnContext, ph: number) => void;
const syncAllMaxHp = syncAllMaxHpAsItsModuleExportsIt as unknown as (tc: TurnContext) => void;
const computeMaxHp = computeMaxHpAsItsModuleExportsIt as unknown as (c: Character, players: unknown[]) => number;
const QUALITY_TIERS: readonly string[] = theQualityTiers;

const fresh = () => board(engine, WORLD, PH);
/** A die, near the survivors' two chances (35% to flee, 50% to lose heart) as often as anywhere else. */
const DIE = fc.constantFrom(0, 0.2, 0.34, 0.35, 0.4, 0.49, 0.5, 0.7, 0.999);
/** Whether a province's battle is unresolved (read through a call, so a check after a staged flag isn't narrowed). */
const flagged = (p: Province) => p._battleUnresolved === true;
const leaderless = (p: Province) => p._leaderlessDefenders === true;
const units = (type: string, quality: string, names: string[]): Unit[] =>
  names.map((unitName) => ({ type, quality, race: 'Human', unitName }));
const ENEMIES = (a: number | null, b: number | null) =>
  a != null && b != null && a !== b && ((a === 0 && b === 1) || (a === 1 && b === 0));

// ── A beaten guard's survivors ────
describe('a beaten guard’s survivors (erodeGuardSurvivors)', () => {
  const erode = (dice: number[], victor?: string) => {
    const b = fresh();
    const lines: string[] = [];
    const surv = units('Shieldwall Levies', 'Average', ['Levy S1', 'Levy S2']).concat(
      units('Goblin Horde', 'Green', ['Gob S1']),
    );
    const kept = withDice(engine, dice, () =>
      erodeGuardSurvivors(b.tc, { name: 'Ulric (wandering)' }, b.X, surv, (l) => lines.push(wordsOf(l)), victor),
    );
    return { b, lines, kept };
  };
  test('fleeing survivors name the victor, and roam as mercenaries', () => {
    const e = erode([0], 'Aldric');
    expect(e.lines).toHaveLength(3);
    for (const l of e.lines)
      expect(l).toMatch(/^— Ulric's .+ break ranks and flee before Aldric's host — they now roam as mercenaries near /);
    expect([e.kept.length, e.b.G.mercenaries?.length]).toEqual([0, 3]);
    expect(e.b.G.mercenaries?.every((m) => m.location === e.b.X.id && m.id.startsWith('merc_'))).toBe(true);
  });
  test('survivors who hold name the victor', () => {
    const e = erode([0.999], 'Aldric');
    expect(e.lines).toHaveLength(3);
    for (const l of e.lines)
      expect(l).toMatch(/^— Ulric's .+ hold their ground unbroken against Aldric's host and rally around Ulric\.$/);
    expect(e.kept).toHaveLength(3);
  });
  test('a demoted survivor names the victor; a Green one that would fall further disbands as before', () => {
    const e = erode([0.999, 0, 0.999, 0, 0.999, 0], 'Aldric');
    expect(e.lines[0]).toMatch(
      /^— Ulric's Levy S1 \(Shieldwall Levies, Average\) lost heart in defeat, reduced to Green — beaten by Aldric's host, they rally around Ulric\.$/,
    );
    expect(e.lines[2]).toMatch(/^— Ulric's Gob S1 \(Goblin Horde\) have had enough — the survivors slip away/);
    expect(e.kept.map((a) => a.unitName)).toEqual(['Levy S1', 'Levy S2']);
  });
  test('with no victor named the old wording stands', () => {
    const e = erode([0]);
    for (const l of e.lines) expect(l).toMatch(/break ranks and flee — they now roam as mercenaries near /);
  });
  test('survivors who hold, with no victor named, rally around the guard (plan P1-12d27: no game reaches it)', () => {
    const e = erode([0.999]);
    expect(e.lines).toHaveLength(3);
    for (const l of e.lines) expect(l).toMatch(/^— Ulric's .+ hold their ground unbroken and rally around Ulric\.$/);
  });
  test(
    'every survivor has exactly one fate, as the dice say, and is told once',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      const survivor = fc.record({
        quality: fc.constantFrom(...QUALITY_TIERS),
        flee: DIE,
      });
      fc.assert(
        fc.property(
          fc.array(survivor, { maxLength: 6 }),
          fc.array(DIE, { minLength: 6, maxLength: 6 }),
          (ss, demote) => {
            const b = fresh();
            const surv = ss.map((s, i): Unit => ({
              type: 'Men-at-Arms',
              quality: s.quality,
              race: 'Human',
              unitName: `the Band ${String(i)}`,
            }));
            // each survivor draws its flight die, then (if it stays) its heart die
            const dice: number[] = [];
            ss.forEach((s, i) => {
              dice.push(s.flee);
              if (s.flee >= 0.35) dice.push(must(demote[i], 'a die'));
            });
            const lines: string[] = [];
            const kept = withDice(engine, dice.length ? dice : [0.5], () =>
              erodeGuardSurvivors(b.tc, { name: 'Ulric' }, b.X, surv, (l) => lines.push(wordsOf(l)), 'Aldric'),
            );
            const fate = ss.map((s, i) =>
              s.flee < 0.35
                ? 'fled'
                : must(demote[i], 'a die') < 0.5
                  ? s.quality === QUALITY_TIERS[0]
                    ? 'disbanded'
                    : 'demoted'
                  : 'held',
            );
            expect(lines).toHaveLength(ss.length);
            // a disbanded company's line doesn't name the victor (disbandLine)
            expect(lines.filter((_, i) => fate[i] !== 'disbanded').every((l) => l.includes("Aldric's host"))).toBe(
              true,
            );
            expect(kept).toEqual(surv.filter((_, i) => fate[i] === 'demoted' || fate[i] === 'held'));
            expect(b.G.mercenaries?.length).toBe(fate.filter((f) => f === 'fled').length);
            // a disbanded company is told so, and keeps no mark: the guard drops it, and the province's list that may
            // still hold it reaches the save
            expect(lines.map((l) => l.includes('disbands'))).toEqual(fate.map((f) => f === 'disbanded'));
            expect(surv.some((a) => '_disbanded' in a)).toBe(false);
            expect(
              surv.map((a, i) => QUALITY_TIERS.indexOf(a.quality) - QUALITY_TIERS.indexOf(must(ss[i], 's').quality)),
            ).toEqual(fate.map((f) => (f === 'demoted' ? -1 : 0)));
          },
        ),
      );
    },
  );
});

// ── Stalled battles ────
describe('a battle left unresolved is fought again (resolveStalledBattles)', () => {
  test('with no province left unresolved nothing happens', () => {
    const b = fresh();
    hero(b, { player: 0, at: b.X, troops: 2 });
    hero(b, { player: 1, at: b.X, troops: 2 });
    const before = JSON.stringify(b.G);
    resolveStalledBattles(b.tc, PH);
    expect([JSON.stringify(b.G), b.lines()]).toEqual([before, []]);
  });
  test('a contest between realms no longer at war lapses, and the two hosts stand down', () => {
    const b = fresh();
    const c = hero(b, { player: 1, at: b.X, troops: 2 });
    const d = hero(b, { player: 2, at: b.X, troops: 2 });
    b.X._battleUnresolved = true;
    resolveStalledBattles(b.tc, PH);
    expect(b.X._battleUnresolved).toBeUndefined();
    expect(allText(b)).toMatch(/The contest for .* lapses — .* are no longer at war, and the two hosts stand down\./);
    expect([c.armies.length, d.armies.length, c._foughtStalledBattlePhase, d._foughtStalledBattlePhase]).toEqual([
      2,
      2,
      undefined,
      undefined,
    ]);
  });
  test('while an armed host there is veiled, the contest is suspended', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    hero(b, { player: 1, at: b.X, troops: 2 });
    Object.assign(c, { _veilTurn: b.G.turn, _veilCastPhase: PH });
    b.X._battleUnresolved = true;
    resolveStalledBattles(b.tc, PH);
    expect([b.X._battleUnresolved, b.lines()]).toEqual([true, []]);
  });
  test('a lone host secures ground nobody owns, or his enemy’s, but never an ally’s or a neutral realm’s', () => {
    for (const [owner, takes] of [
      [null, true],
      [1, true],
      [2, false],
    ] as const) {
      const b = fresh();
      b.own(b.X, owner);
      const c = hero(b, { player: 0, at: b.X, troops: 2 });
      b.X._battleUnresolved = true;
      resolveStalledBattles(b.tc, PH);
      expect([b.X.owner, b.G.players[0]?.provinces.includes(b.X.id), b.X._battleUnresolved]).toEqual([
        takes ? 0 : owner,
        takes,
        false,
      ]);
      expect(allText(b).includes(`${c.name} holds ${b.X.name} unopposed and secures it.`)).toBe(takes);
    }
  });
  test('R-546: a host whose hero has fallen storms the garrison too, and takes the province if it wins', () => {
    const b = fresh();
    b.own(b.X, 1);
    b.X.garrisonArmies = units('Shieldwall Levies', 'Green', ['the Gate Watch']);
    const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite' });
    Object.assign(c, { alive: false, _leaderlessHost: true });
    b.X._battleUnresolved = true;
    const merits = c['merits'];
    resolveStalledBattles(b.tc, PH);
    expect(allText(b)).toMatch(/Battle for /);
    expect(allText(b)).toContain(`${c.name}'s leaderless host`);
    expect([b.X.owner, b.X.garrisonArmies, c.alive, c['merits']]).toEqual([0, [], false, merits]);
  });
  test('a lone host on enemy ground with its garrison still standing must beat the garrison first', () => {
    const b = fresh();
    b.own(b.X, 1);
    b.X.garrisonArmies = units('Shieldwall Levies', 'Green', ['the Gate Watch']);
    const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite' });
    b.X._battleUnresolved = true;
    resolveStalledBattles(b.tc, PH);
    expect(allText(b)).not.toContain('unopposed');
    expect(allText(b)).toMatch(/Battle for /);
    expect(b.X._hadBattleThisTurn).toBe(true);
    expect(allText(b)).toContain(`${c.name} overcomes the defenders and claims ${b.X.name}`);
    expect([b.X.owner, b.X.garrisonArmies]).toEqual([0, []]);
  });
  test('two warring hosts: the invader presses the attack, spending a point; each has had his battle for the phase', () => {
    const b = fresh();
    b.own(b.X, 1);
    b.own(must(b.ring1[0], 'a neighbour'), 1); // where the beaten owner falls back
    const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite', land: 2 });
    const d = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green', land: 2 });
    b.X._battleUnresolved = true;
    resolveStalledBattles(b.tc, PH);
    const text = allText(b);
    expect(text).toContain(`⚔ The unfinished battle for ${b.X.name} resumes — ${c.name} and ${d.name} clash again.`);
    expect([c._foughtStalledBattlePhase, d._foughtStalledBattlePhase]).toEqual([PH, PH]);
    expect([points(b, c).land, points(b, d).land]).toEqual([1, 2]);
    expect(text).toContain(`${c.name}'s forces defeat`);
    expect(text).toContain(`${c.name} secures ${b.X.name}!`);
    expect([b.X.owner, b.X._battleUnresolved]).toEqual([0, false]);
  });
  test('a neutral guard is pressed again: the attacker spends a point and has had his battle; won ground is his', () => {
    const b = fresh();
    const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite', land: 1 });
    const g = hero(b, { player: null, at: b.X, troops: 2, quality: 'Green' });
    Object.assign(g, { name: 'Ulric', _isNeutralGuard: true });
    b.X.neutralDefenders = [...g.armies];
    b.X.npcArmies = 2;
    b.X._battleUnresolved = true;
    resolveStalledBattles(b.tc, PH);
    expect(allText(b)).toContain(
      `⚔ The unfinished battle for ${b.X.name} resumes — ${c.name} presses the attack on Ulric.`,
    );
    expect([c._foughtStalledBattlePhase, points(b, c).land]).toEqual([PH, 0]);
    // the guard's survivors may hold on (the dice): then the province is still contested; otherwise it is his, and
    // contested no longer
    expect(b.X.owner === 0).toBe(!flagged(b.X));
    expect(b.X.owner === 0).toBe(
      allText(b).includes(`${c.name} finally overcomes the defenders and claims ${b.X.name}!`),
    );
  });
  test("R-250 (c): a guard's battle is pressed only by the realm that began it and its allies, never by a neutral realm's stronger host", () => {
    // realm 1 began it; realm 2, at peace with realm 1, stands there stronger; realm 0 is realm 2's ally, not realm 1's
    const staged = (begunBy: number, ...hosts: [number, number][]) => {
      const b = fresh();
      b.G.relations['1-2'] = 'neutral';
      const heroes = hosts.map(([player, troops]) => hero(b, { player, at: b.X, troops, quality: 'Elite', land: 1 }));
      const g = hero(b, { player: null, at: b.X, troops: 2, quality: 'Green' });
      Object.assign(g, { name: 'Ulric', _isNeutralGuard: true });
      b.X.neutralDefenders = [...g.armies];
      b.X.npcArmies = 2;
      b.X._battleUnresolved = true;
      b.X['_battleBegunBy'] = begunBy;
      resolveStalledBattles(b.tc, PH);
      const pressed = heroes.map((h) => allText(b).includes(`${h.name} presses the attack on Ulric`));
      return { pressed, fought: heroes.map((h) => h._foughtStalledBattlePhase === PH), owner: b.X.owner };
    };
    const theStarterAndANeutralHost = staged(1, [1, 4], [2, 12]);
    expect([theStarterAndANeutralHost.pressed, theStarterAndANeutralHost.fought]).toEqual([
      [true, false],
      [true, false],
    ]);
    expect([null, 1]).toContain(theStarterAndANeutralHost.owner);
    // the side that began it includes its allies: realm 2 began it, realm 0 (its ally) presses it, the stronger
    const anAllyOfTheStarter = staged(2, [2, 2], [0, 12]);
    expect(anAllyOfTheStarter.pressed).toEqual([false, true]);
    // nobody of the side that began it is left: the neutral host takes no part, and the ground stays nobody's
    const onlyANeutralHostLeft = staged(1, [2, 12]);
    expect(onlyANeutralHostLeft).toEqual({ pressed: [false], fought: [false], owner: null });
  });
  test('an attacker the guard throws back retreats to his own ground next door, or with no way out stays pinned', () => {
    for (const way of ['home', 'none'] as const) {
      const b = fresh();
      const A = must(b.ring1[0], 'a neighbour');
      if (way === 'home') b.own(A, 0);
      else
        b.ring1.forEach((p) => {
          b.own(p, 1);
        });
      const c = hero(b, { player: 0, at: b.X, troops: 3, quality: 'Green' });
      const g = hero(b, { player: null, at: b.X, troops: 12, quality: 'Elite' });
      Object.assign(g, { name: 'Ulric', _isNeutralGuard: true });
      b.X.neutralDefenders = [...g.armies];
      b.X._battleUnresolved = true;
      resolveStalledBattles(b.tc, PH);
      const text = allText(b);
      expect(text).toMatch(/forces are repelled!/);
      // a host cut down to the last company has nothing left to move; one that stands has fallen back (in the battle,
      // or breaking off after it) or, with no way out, is pinned there and the battle goes on
      const gone = c.armies.length === 0;
      expect(
        gone ||
          (way === 'home'
            ? c.location === A.id && new RegExp(`retreats? to ${A.name}\\.`).test(text)
            : c.location === b.X.id && flagged(b.X)),
      ).toBe(true);
      expect(b.X.owner).toBe(null);
    }
  });
});

// ── A host gained in a province ────
describe('a host gained in a province (resolveUnitGainInProvince)', () => {
  test('nothing to settle: no realm, his own province, or no troops', () => {
    const b = fresh();
    b.own(b.X, 0);
    const mine = hero(b, { player: 0, at: b.X, troops: 2 });
    const empty = hero(b, { player: 1, at: b.X, troops: 0 });
    const wild = hero(b, { player: null, at: b.X, troops: 2 });
    const before = JSON.stringify(b.G);
    expect([mine, empty, wild].map((c) => resolveUnitGainInProvince(b.tc, c, b.X, PH))).toEqual([false, false, false]);
    expect([JSON.stringify(b.G), b.lines()]).toEqual([before, []]);
  });
  test('in an ally’s or a neutral realm’s province he makes no move against it, and its owner is told', () => {
    for (const [mine, owner, why] of [
      [0, 2, 'your realms are allied'],
      [1, 2, 'your realms are not at war'],
    ] as const) {
      const b = fresh();
      b.own(b.X, owner);
      const c = hero(b, { player: mine, at: b.X, troops: 2 });
      expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(false);
      expect(b.X.owner).toBe(owner);
      expect(b.lines().some((l) => (l.targets ?? []).includes(owner) && l.text.includes(why))).toBe(true);
    }
  });
  test("R-250: where a neutral realm's host stands on ground nobody holds, a host he gained makes no move on it; an ally's host is no bar", () => {
    // realm 1 and realm 2 neutral (set here); realm 0 and realm 2 allied
    for (const [mine, theirs, taken] of [
      [1, 2, false],
      [0, 2, true],
    ] as const) {
      const b = fresh();
      b.G.relations['1-2'] = 'neutral'; // (the board's 'peace' is no state the turn knows: KD to be filed)
      hero(b, { player: theirs, at: b.X, troops: 2 });
      const c = hero(b, { player: mine, at: b.X, troops: 2 });
      expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(false);
      expect(b.X.owner).toBe(taken ? mine : null);
      expect(allText(b).includes(`${c.name}'s new host makes no move on ${b.X.name}`)).toBe(!taken);
    }
  });
  test('ground with nobody to defend it is taken at once; a realm’s is remembered as taken from it', () => {
    for (const owner of [null, 1] as const) {
      const b = fresh();
      b.own(b.X, owner);
      const c = hero(b, { player: 0, at: b.X, troops: 2 });
      expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(false);
      expect([
        b.X.owner,
        b.G.players[0]?.provinces.includes(b.X.id),
        b.G.players[1]?.provinces.includes(b.X.id),
      ]).toEqual([0, true, false]);
      expect(b.X.visitedBy).toContain(0);
      expect(b.X['_takenByUnitGain']).toEqual(owner == null ? undefined : { turn: b.G.turn, ph: PH, from: 1 });
      expect(allText(b)).toContain(`With fresh troops now at their back, ${c.name} takes control of ${b.X.name} for `);
    }
  });
  test('a war front’s host is told that no one stands to defend it', () => {
    const b = fresh();
    b.own(b.X, 1);
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    c['_warFront'] = true;
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    expect(allText(b)).toContain(`No one stands to defend ${b.X.name} — ${c.name} takes control of it for `);
  });
  test('while the Defend step is open, a host a Defend general would answer waits for it, queued once', () => {
    const b = fresh();
    b.own(b.X, 1);
    const watcher = hero(b, { player: 1, at: must(b.ring1[0], 'a neighbour'), troops: 2 });
    watcher._defend = { active: true };
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    b.tc['_tier0Open'] = true;
    expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(false);
    expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(false);
    const queue = b.tc['_unitGainQueue'] as { c: Character; prov: Province }[];
    expect(queue.map((q) => [q.c.id, q.prov.id])).toEqual([[c.id, b.X.id]]);
    expect([b.X.owner, watcher.location]).toEqual([1, must(b.ring1[0], 'a neighbour').id]);
    expect(allText(b)).toContain(`${c.name}'s new host is still forming up in ${b.X.name}`);
    // with no general to answer, nothing waits
    const b2 = fresh();
    b2.own(b2.X, 1);
    const c2 = hero(b2, { player: 0, at: b2.X, troops: 2 });
    b2.tc['_tier0Open'] = true;
    resolveUnitGainInProvince(b2.tc, c2, b2.X, PH);
    expect([(b2.tc['_unitGainQueue'] as unknown[]).length, b2.X.owner]).toEqual([0, 0]);
  });
  test('an enemy realm’s garrison is stormed: a battle is fought, and won ground is his', () => {
    const b = fresh();
    b.own(b.X, 1);
    b.own(must(b.ring1[0], 'a neighbour'), 1);
    b.X.garrisonArmies = units('Shieldwall Levies', 'Green', ['the Gate Watch']);
    const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite' });
    expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(true);
    expect([b.X._hadBattleThisTurn, c['_resumeBattle'], c['_openingClash']]).toEqual([true, undefined, undefined]);
    expect(allText(b)).toMatch(/Battle for /);
    expect(allText(b)).toContain(`${c.name} overcomes the defenders and claims ${b.X.name} for `);
    expect([b.X.owner, b.X.garrisonArmies]).toEqual([0, []]);
  });
  test('R-277: a host of a Good realm standing in its ally’s province joins its defence; allies neither Good, not', () => {
    const theDefence = (allysCreed: string) => {
      const b = fresh();
      b.G.players.forEach((pl, i) => {
        (pl as { alignment?: string }).alignment = i === 2 ? allysCreed : 'Neutral';
      });
      b.G.relations = { '0-1': 'enemy', '0-2': 'enemy', '1-2': 'allied' };
      b.own(b.X, 1);
      b.own(must(b.ring1[0], 'a neighbour'), 1);
      const owners = hero(b, { player: 1, at: b.X, troops: 2, quality: 'Average' });
      const allys = hero(b, { player: 2, at: b.X, troops: 2, quality: 'Average' });
      const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite' });
      resolveUnitGainInProvince(b.tc, c, b.X, PH);
      return allText(b).includes(`${owners.name} is reinforced by ${allys.name} in the defence of ${b.X.name}!`);
    };
    expect({ good: theDefence('Good'), neutral: theDefence('Neutral') }).toEqual({ good: true, neutral: false });
  });
  test('a leaderless neutral garrison fights on: the ground is his, or its survivors still contest it', () => {
    const b = fresh();
    b.X._leaderlessDefenders = true;
    b.X.neutralDefenders = units('Shieldwall Levies', 'Green', ['Levy L1', 'Levy L2']);
    b.X.npcArmies = 2;
    const c = hero(b, { player: 0, at: b.X, troops: 12, quality: 'Elite' });
    expect(resolveUnitGainInProvince(b.tc, c, b.X, PH)).toBe(true);
    expect(allText(b)).toMatch(/Battle for /);
    expect(b.X.owner === 0 || flagged(b.X)).toBe(true);
    expect(b.X.owner === 0).toBe(allText(b).includes(`${c.name} overcomes the defenders and claims ${b.X.name} for `));
    expect(leaderless(b.X)).toBe(b.X.neutralDefenders.length > 0);
    expect(b.X.npcArmies).toBe(b.X.neutralDefenders.length);
  });
});

// ── War fronts and stand-offs ────
const standing = fc.record({
  player: fc.constantFrom<number | null>(0, 0, 1, 1, 2, null),
  where: fc.constantFrom(0, 0, 0, 0, 1, 2, 3, 4, 5, 6), // most of them in X, to meet each other
  troops: fc.constantFrom(0, 1, 2),
  phantom: fc.constantFrom(false, false, false, true),
  veiled: fc.constantFrom(false, false, false, true),
  dead: fc.constantFrom(false, false, false, false, true),
});
const field = fc.record({
  heroes: fc.array(standing, { minLength: 1, maxLength: 8 }),
  owners: fc.array(fc.constantFrom<number | null>(null, 0, 1, 2), { minLength: 7, maxLength: 7 }),
  flagged: fc.array(fc.constantFrom(false, false, false, true), { minLength: 7, maxLength: 7 }),
  except: fc.array(fc.constantFrom(false, false, false, true), { minLength: 7, maxLength: 7 }),
});
type Field = typeof field extends fc.Arbitrary<infer T> ? T : never;
/** Heroes standing about X and its neighbours (seven provinces), some armed, some veiled, some dead. */
function stageField(f: Field) {
  const b = fresh();
  const seven = [b.X, ...b.ring1];
  seven.forEach((p, i) => {
    b.own(p, f.owners[i] ?? null);
    if (f.flagged[i]) p._battleUnresolved = true;
  });
  const hs = f.heroes.map((s) => {
    const c = hero(b, { player: s.player, at: must(seven[s.where % 7], 'a province'), troops: s.troops });
    if (s.phantom) c.armies.forEach((a) => (a['_phantom'] = true));
    if (s.veiled) Object.assign(c, { _veilTurn: b.G.turn, _veilCastPhase: PH });
    if (s.dead) c.alive = false;
    return c;
  });
  return { b, seven, hs };
}
const visible = (c: Character) => c.alive && c['_veilTurn'] == null;
const armedReal = (c: Character) => c.armies.some((a) => !a['_phantom']);

describe('war fronts and enemy stand-offs', () => {
  test(
    'warFrontThreats: exactly the armed, unveiled hosts on enemy-owned ground or beside an armed enemy host',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      fc.assert(
        fc.property(field, (f) => {
          const { b, hs } = stageField(f);
          const want = hs.flatMap((c) => {
            if (!visible(c) || c.player == null || !armedReal(c)) return [];
            const p = must(b.G.world.provinces[c.location], 'his province');
            const onEnemyLand = ENEMIES(c.player, p.owner);
            const facesEnemyHost = hs.some(
              (o) => o !== c && visible(o) && o.location === p.id && armedReal(o) && ENEMIES(c.player, o.player),
            );
            return onEnemyLand || facesEnemyHost ? [{ id: c.id, prov: p.id, onEnemyLand, facesEnemyHost }] : [];
          });
          expect(
            warFrontThreats(b.tc).map((t) => ({
              id: t.c.id,
              prov: t.prov.id,
              onEnemyLand: t.onEnemyLand,
              facesEnemyHost: t.facesEnemyHost,
            })),
          ).toEqual(want);
        }),
      );
    },
  );
  test(
    'flagEnemyStandoffs: a province where two warring realms’ armed, unveiled forces stand is a battle waiting',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      fc.assert(
        fc.property(field, (f) => {
          const { b, seven, hs } = stageField(f);
          const except = new Set(seven.filter((_, i) => f.except[i]).map((p) => p.id));
          const was = seven.map((p) => p._battleUnresolved ?? false);
          flagEnemyStandoffs(b.tc, except);
          const want = seven.map((p, i) => {
            if (was[i]) return true;
            if (except.has(p.id)) return false;
            const here = hs.filter((c) => visible(c) && c.location === p.id && c.armies.length > 0 && c.player != null);
            return here.some((c) => here.some((o) => ENEMIES(c.player, o.player)));
          });
          expect(seven.map((p) => p._battleUnresolved ?? false)).toEqual(want);
        }),
      );
    },
  );

  test('flagEnemyStandoffs: a veiled host stands with an enemy host unseen, and no battle waits', () => {
    for (const veiled of [false, true]) {
      const b = fresh();
      hero(b, { player: 0, at: b.X, troops: 1 });
      const e = hero(b, { player: 1, at: b.X, troops: 1 });
      if (veiled) Object.assign(e, { _veilTurn: b.G.turn, _veilCastPhase: PH });
      flagEnemyStandoffs(b.tc, null);
      expect(flagged(b.X)).toBe(!veiled);
    }
  });
  /** Lists the war fronts as the turn does when it begins (resolveTurn, before the phase loop). */
  const startOfTurn = (b: Board) => {
    const at = b.tc['_warFrontAtStart'] as Map<number, number>;
    const provs = b.tc['_warFrontProvs'] as Set<number>;
    warFrontThreats(b.tc).forEach(({ c, prov }) => {
      if (!prov._battleUnresolved) at.set(c.id, prov.id);
    });
    at.forEach((pid) => provs.add(pid));
  };
  test('with no war front at the turn’s start, nothing happens', () => {
    const b = fresh();
    startOfTurn(b);
    resolveWarFronts(b.tc, 0);
    expect(b.lines()).toEqual([]);
  });
  test('a host standing on undefended enemy ground since the turn began turns on it at the end of Spring', () => {
    const b = fresh();
    b.own(b.X, 1);
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    startOfTurn(b);
    resolveWarFronts(b.tc, 0);
    const text = allText(b);
    expect(text).toMatch(new RegExp(`^⚔ War stands between .* and ${c.name}`, 'm'));
    expect(text).toContain(`No one stands to defend ${b.X.name} — ${c.name} takes control of it for `);
    expect([b.X.owner, c['_warFront']]).toEqual([0, undefined]);
  });
  test('not where the province has been fought over already, nor once the host has gone', () => {
    for (const stage of [
      (b: Board) => {
        b.X._hadBattleThisTurn = true;
      },
      (b: Board, c: Character) => {
        const A = must(b.ring1[0], 'a neighbour');
        b.X.characters = b.X.characters.filter((id) => id !== c.id);
        A.characters.push(c.id);
        c.location = A.id;
      },
    ]) {
      const b = fresh();
      b.own(b.X, 1);
      const c = hero(b, { player: 0, at: b.X, troops: 2 });
      startOfTurn(b);
      stage(b, c);
      resolveWarFronts(b.tc, 0);
      expect([b.X.owner, allText(b).includes('War stands between')]).toEqual([1, false]);
    }
  });
  test('two warring hosts on ground nobody owns: the stronger turns on the province, and they fight', () => {
    const b = fresh();
    const strong = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    const weak = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
    startOfTurn(b);
    resolveWarFronts(b.tc, 0);
    const text = allText(b);
    expect(text).toMatch(new RegExp(`^⚔ War stands between .* and ${strong.name}`, 'm'));
    expect(text).not.toMatch(new RegExp(`and ${weak.name}\\S* has held`));
    expect(text).toMatch(/Battle for /);
    expect(b.X._hadBattleThisTurn).toBe(true);
  });
  test('two warring hosts on a third realm’s land fight each other there, as a war front’s first clash', () => {
    const b = fresh();
    b.own(b.X, 2);
    const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    const d = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
    startOfTurn(b);
    resolveWarFronts(b.tc, 0);
    const text = allText(b);
    expect(text).toMatch(/⚔ War has come to .* have stood on the same ground since the season opened/);
    // whoever wins, the province stays with its owner (R-165)
    expect([c._foughtStalledBattlePhase, d._foughtStalledBattlePhase, b.X.owner]).toEqual([0, 0, 2]);
  });
});

// ── The max-HP resync ────
describe('every hero’s maximum HP kept in step (syncAllMaxHp)', () => {
  test(
    'each living hero’s maximum is brought in line and told once; a second pass finds nothing',
    timeLimitForPropertyRuns(RUNS, 50),
    () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              off: fc.integer({ min: -6, max: 6 }),
              hp: fc.nat(40),
              dead: fc.boolean(),
              realm: fc.constantFrom<number | null>(0, 1, null),
            }),
            { minLength: 1, maxLength: 5 },
          ),
          (hs) => {
            const b = fresh();
            const cs = hs.map((h) => {
              const c = hero(b, { player: h.realm, at: b.X });
              const right = computeMaxHp(c, b.G.players);
              c.maxHp = right + h.off;
              c.hp = Math.min(h.hp, c.maxHp);
              if (h.dead) c.alive = false;
              return { c, right, was: { maxHp: c.maxHp, hp: c.hp } };
            });
            syncAllMaxHp(b.tc);
            for (const { c, right, was } of cs) {
              const changed = c.alive && was.maxHp !== right;
              expect(c.maxHp).toBe(c.alive ? right : was.maxHp);
              const told = b.lines().filter((l) => l.text.includes(`${c.name}'s maximum HP`));
              expect(told).toHaveLength(changed ? 1 : 0);
              expect(c.hp).toBe(
                !changed
                  ? was.hp
                  : right > was.maxHp
                    ? Math.min(right, was.hp + right - was.maxHp)
                    : Math.max(Math.min(1, was.hp), Math.min(was.hp, right)),
              );
            }
            const n = b.lines().length;
            syncAllMaxHp(b.tc);
            expect(b.lines()).toHaveLength(n);
          },
        ),
      );
    },
  );

  // R-117 (a maintainer, 2026-10-31): a rise is his own realm's alone, told to it (no deed, no sight), in a province or
  // in none, and its fact names that realm (the leak check's "a line for one realm alone" reads it).
  test.each([
    ['in a province', true],
    ['in no province', false],
  ])('a rise %s is told to his realm alone, and its fact names his realm', (_where, inAProvince) => {
    const b = fresh();
    const c = hero(b, { player: 1, at: b.X });
    if (!inAProvince) c.location = null as never;
    c.maxHp = computeMaxHp(c, b.G.players) - 4;
    c.hp = c.maxHp - 3;
    const from = b.tc.turnLog.length;
    syncAllMaxHp(b.tc);
    const told = b.tc.turnLog.slice(from).filter((l) => l['charId'] === c.id);
    expect(
      told.map((l) => ({
        fact: l['fact'],
        actor: l['actor'],
        targets: l['targets'],
        public: l['public'],
        at: l['provinceId'],
      })),
    ).toEqual([
      {
        fact: {
          kind: "a hero's maximum hit points rise as the phase ends",
          realm: 1,
          heroName: c.name,
          by: 4,
          maxHp: c.maxHp,
          hp: c.hp,
        },
        actor: null,
        targets: [1],
        public: false,
        at: inAProvince ? b.X.id : null,
      },
    ]);
  });

  // A rise of a hero of no realm is told to none, nobody's deed (the actor -1 its line keeps), under no
  // hero while no order resolves; its fact names no realm.
  test('a rise of a hero of no realm is told to none, and is nobody’s deed', () => {
    const b = fresh();
    const c = hero(b, { player: null, at: b.X });
    c.maxHp = computeMaxHp(c, b.G.players) - 4;
    c.hp = c.maxHp - 3;
    const from = b.tc.turnLog.length;
    syncAllMaxHp(b.tc);
    expect(
      b.tc.turnLog.slice(from).map((l) => ({
        fact: l['fact'],
        actor: l['actor'],
        targets: l['targets'],
        public: l['public'],
        charId: l['charId'],
        at: l['provinceId'],
      })),
    ).toEqual([
      {
        fact: {
          kind: "a hero's maximum hit points rise as the phase ends",
          realm: null,
          heroName: c.name,
          by: 4,
          maxHp: c.maxHp,
          hp: c.hp,
        },
        actor: -1,
        targets: [],
        public: false,
        charId: null,
        at: null,
      },
    ]);
  });
});

// ── The hosts and the defenders named in the lines no matrix game reaches ────
// By the matrix's coverage of both sets (npm run proof:unreached), no game reaches these lines; each is
// played with the host's commander alive and fallen, and its words read whole. The battle itself is stood in
// (combatVsNPC, combatVsChar, creditBattle, emitBattle and markOrcAttackWin, each on its module, put back after each
// case): a battle won or lost as the case needs, so that what follows it is staged directly.
const lines = (b: ReturnType<typeof fresh>) => allText(b).split('\n');
/** A host's label: its commander's name, or "<name>'s leaderless host" once he has fallen. */
const label = (c: Character, fallen: boolean) => (fallen ? `${c.name}'s leaderless host` : c.name);

// ── The battle, stood in: each function by vi.spyOn on the module that exports it, put back after each case ────
// (Vitest's restoreMocks; the vm's globals before). Each is called only from files other than its own (the stalled
// battles, the hosts gained, the war fronts' and the moves' files), where a stand-in on its module reaches
// (docs/traps.md). A second stand-in for one function in a case replaces the first, as on the vm.
const theBattlesAgainstDefenders = await import('../../src/engine/battle/battles-against-province-defenders.ts');
const theBattlesBetweenHeroes = await import('../../src/engine/battle/battles-between-heroes.ts');
const theBattleMerit = await import('../../src/engine/titles/title-holders-and-battle-merit.ts');
const theBattleLines = await import('../../src/engine/battle/battle-report-lines-and-force-markers.ts');
const theSpoils = await import('../../src/engine/units/drill-and-spoils.ts');
const theRetreatsBySea = await import('../../src/engine/units/sea-lift-stranding-and-retreats.ts');
/** A stand-in: it is handed what the function is, and gives what the code after it reads. */
type AStandIn = (...a: never[]) => unknown;
const standInFor = {
  combatVsNPC: (f: AStandIn) =>
    vi
      .spyOn(theBattlesAgainstDefenders, 'combatVsNPC')
      .mockImplementation(f as unknown as typeof theBattlesAgainstDefenders.combatVsNPC),
  combatVsChar: (f: AStandIn) =>
    vi
      .spyOn(theBattlesBetweenHeroes, 'combatVsChar')
      .mockImplementation(f as unknown as typeof theBattlesBetweenHeroes.combatVsChar),
  creditBattle: (f: AStandIn) =>
    vi.spyOn(theBattleMerit, 'creditBattle').mockImplementation(f as unknown as typeof theBattleMerit.creditBattle),
  emitBattle: (f: AStandIn) =>
    vi.spyOn(theBattleLines, 'emitBattle').mockImplementation(f as unknown as typeof theBattleLines.emitBattle),
  markOrcAttackWin: (f: AStandIn) =>
    vi.spyOn(theSpoils, 'markOrcAttackWin').mockImplementation(f as unknown as typeof theSpoils.markOrcAttackWin),
  navalSplitRetreat: (f: AStandIn) =>
    vi
      .spyOn(theRetreatsBySea, 'navalSplitRetreat')
      .mockImplementation(f as unknown as typeof theRetreatsBySea.navalSplitRetreat),
  seaTrapLine: (f: AStandIn) =>
    vi.spyOn(theRetreatsBySea, 'seaTrapLine').mockImplementation(f as unknown as typeof theRetreatsBySea.seaTrapLine),
};
function standIn(fns: Partial<Record<keyof typeof standInFor, AStandIn>>) {
  for (const k of Object.keys(fns) as (keyof typeof standInFor)[]) {
    const f = fns[k];
    if (f) standInFor[k](f);
  }
}
const noop = () => undefined;
/** The battle won or lost, and nothing else of it told or credited. */
const aBattle = (won: boolean, before: (...a: unknown[]) => void = noop) => {
  standIn({
    combatVsNPC: (...a: unknown[]) => (before(...a), { won, narrative: [] }),
    combatVsChar: (...a: unknown[]) => (before(...a), { won, narrative: [] }),
    creditBattle: noop,
    emitBattle: noop,
    markOrcAttackWin: noop,
  });
};

describe('the hosts and defenders a stalled battle names, in the lines no game reaches (resolveStalledBattles)', () => {
  for (const fallen of [false, true]) {
    const who = fallen ? 'his host leaderless' : 'its commander alive';
    test(`a guard "(wandering)" and a leaderless garrison are pressed again, and each throws the attacker back, who breaks off and retreats (${who})`, () => {
      for (const guarded of [true, false]) {
        const b = fresh();
        const A = must(b.ring1[0], 'a neighbour');
        b.own(A, 0);
        const c = hero(b, { player: 0, at: b.X, troops: 3, quality: 'Green' });
        Object.assign(c, { _attackedFrom: A.id }, fallen ? { _leaderlessHost: true } : {});
        if (guarded) {
          const guard = hero(b, { player: null, at: b.X, troops: 3, quality: 'Elite' });
          Object.assign(guard, { name: 'Ulric (wandering)', _isNeutralGuard: true });
          b.X.neutralDefenders = [...guard.armies];
        } else {
          b.X._leaderlessDefenders = true;
          b.X.neutralDefenders = units('Shieldwall Levies', 'Elite', ['Levy L1', 'Levy L2']);
        }
        b.X.npcArmies = 2;
        b.X._battleUnresolved = true;
        aBattle(false);
        resolveStalledBattles(b.tc, PH);
        expect(lines(b)).toEqual(
          expect.arrayContaining([
            `⚔ The unfinished battle for ${b.X.name} resumes — ${label(c, fallen)} presses the attack on ${guarded ? 'Ulric' : `the defenders of ${b.X.name}`}.`,
            `${label(c, fallen)} breaks off and retreats to ${A.name}.`,
          ]),
        );
        expect(c.location).toBe(A.id);
      }
    });
    test(`a leaderless garrison pressed again is beaten, but its survivors hold: commanderless, they still contest the province (${who})`, () => {
      const b = fresh();
      const c = hero(b, { player: 0, at: b.X, troops: 3, quality: 'Elite' });
      if (fallen) Object.assign(c, { _leaderlessHost: true });
      b.X._leaderlessDefenders = true;
      b.X.neutralDefenders = units('Shieldwall Levies', 'Average', ['Levy L1', 'Levy L2']);
      b.X.npcArmies = 2;
      b.X._battleUnresolved = true;
      aBattle(true);
      withDice(engine, [0.999], () => {
        resolveStalledBattles(b.tc, PH);
      });
      expect(lines(b)).toContain(
        `💢 Commanderless but unbroken, 2 surviving units still contest ${b.X.name} — the fight resumes next phase!`,
      );
      expect(b.X._battleUnresolved).toBe(true);
    });
    test(`war comes to a province two realms' hosts share: each host by its label and its realm (${who})`, () => {
      const b = fresh();
      b.own(b.X, 1);
      const c = hero(b, { player: 0, at: b.X, troops: 2, land: 2 });
      const d = hero(b, { player: 1, at: b.X, troops: 2, land: 2 });
      if (fallen) Object.assign(d, { _leaderlessHost: true });
      b.X._battleUnresolved = true;
      aBattle(true);
      resolveStalledBattles(b.tc, PH, undefined, true);
      const [r0, r1] = [0, 1].map((p) => must(b.G.players[p], 'a realm').name);
      const season = (b.tc as unknown as { SEASONS: string[] }).SEASONS[PH];
      expect(lines(b)).toContain(
        `⚔ War has come to ${b.X.name}: ${c.name} (${String(r0)}) and ${label(d, fallen)} (${String(r1)}) have stood on the same ground since the season opened, and with ${String(season)}'s orders done they fall upon each other.`,
      );
    });
    test(`the winner's realm has no name to give, and the beaten side's hulls ashore hold the province against his host (${who})`, () => {
      const b = fresh();
      b.own(b.X, 1);
      const c = hero(b, { player: 0, at: b.X, troops: 2, land: 2 });
      hero(b, { player: 1, at: b.X, troops: 2, land: 2 });
      if (fallen) Object.assign(c, { _leaderlessHost: true });
      must(b.G.players[0], 'a realm').name = '';
      b.X._battleUnresolved = true;
      // the battle won by the attacker; the beaten side's column is gone, its hulls left ashore in the province
      aBattle(true, (...a: unknown[]) => {
        (a[2] as Character).armies = [];
        b.X.garrisonArmies = [
          { type: 'Galleon Fleet', quality: 'Average', race: 'Human', unitName: 'the Harbour Fleet', _navalHold: 1 },
        ];
      });
      resolveStalledBattles(b.tc, PH);
      const r1 = must(b.G.players[1], 'a realm').name;
      const hold = lines(b).find((l) => l.startsWith('⚓'));
      expect(hold?.startsWith(`⚓ ${r1}'s `)).toBe(true);
      expect(
        hold?.endsWith(
          ` still lies off ${b.X.name} — the ground is not ${label(c, fallen)}'s while it is there, and the fight resumes next phase.`,
        ),
      ).toBe(true);
      expect(b.X.owner).toBe(1);
    });
  }
});

describe('the host a host gained in a province names, in the lines no game reaches (resolveUnitGainInProvince)', () => {
  for (const fallen of [false, true]) {
    const who = fallen ? 'its commander fallen' : 'its commander alive';
    test(`he has the better of the fighting, but a leaderless garrison's survivors still hold, rallying round "the defenders" (${who})`, () => {
      const b = fresh();
      b.X._leaderlessDefenders = true;
      b.X.neutralDefenders = units('Shieldwall Levies', 'Average', ['Levy L1', 'Levy L2']);
      b.X.npcArmies = 2;
      const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
      if (fallen) c.alive = false;
      aBattle(true);
      withDice(engine, [0.999], () => resolveUnitGainInProvince(b.tc, c, b.X, PH));
      const told = lines(b);
      expect(told).toContain(
        `⚔ ${label(c, fallen)} has the better of the fighting in ${b.X.name}, but 2 leaderless defending units still hold the field — the province is not yet taken.`,
      );
      for (const n of ['Levy L1', 'Levy L2'])
        expect(told.find((l) => l.includes(n))).toMatch(
          new RegExp(`hold their ground unbroken against ${c.name}'s host and rally around the defenders\\.$`),
        );
    });
    test(`he beats a third realm's column, but the province's garrison never fought and still mans the walls (${who})`, () => {
      const b = fresh();
      b.own(b.X, 1);
      b.X.garrisonArmies = units('Shieldwall Levies', 'Green', ['the Gate Watch']);
      b.G.relations['0-2'] = 'enemy';
      const d = hero(b, { player: 2, at: b.X, troops: 2 });
      const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
      if (fallen) c.alive = false;
      aBattle(true, () => {
        d.armies = [];
      });
      resolveUnitGainInProvince(b.tc, c, b.X, PH);
      expect(lines(b)).toContain(
        `⚔ ${label(c, fallen)} has the better of the fighting in ${b.X.name}, but its garrison still mans the walls — the province is not yet taken.`,
      );
    });
  }
});

describe('a beaten guard’s survivors with no guard to name, and a victor "(wandering)" (erodeGuardSurvivors)', () => {
  const erode = (dice: number[], victor?: string) => {
    const b = fresh();
    const told: string[] = [];
    withDice(engine, dice, () =>
      erodeGuardSurvivors(
        b.tc,
        null,
        b.X,
        units('Shieldwall Levies', 'Average', ['Levy S1']),
        (l) => told.push(theWordsOf(l)),
        victor,
      ),
    );
    return told;
  };
  test('survivors who hold rally around the defenders, against the victor\'s host, " (wandering)" cut', () => {
    expect(erode([0.999], 'Aldric (wandering)')).toEqual([
      "— the defenders' Levy S1 (Shieldwall Levies, Average) hold their ground unbroken against Aldric's host and rally around the defenders.",
    ]);
  });
  test('a survivor who loses heart, with no victor named, rallies around the defenders', () => {
    expect(erode([0.999, 0])).toEqual([
      "— the defenders' Levy S1 (Shieldwall Levies, Average) lost heart in defeat, reduced to Green — they rally around the defenders.",
    ]);
  });
  test('survivors who flee before the victor\'s host, " (wandering)" cut', () => {
    expect(erode([0], 'Aldric (wandering)')[0]).toMatch(/break ranks and flee before Aldric's host — they now roam/);
  });
});

// ── The lines no matrix game reaches in the three files ────
// By npm run proof:unreached, no game of either set runs these lines; each case stages what the line reads
// (the battle stood in as above, or a callee the vm's globals hold) and reads what it writes.
/** A line of the log whose words hold `words`. */
const theLineThatSays = (b: Board, words: string) => b.lines().find((l) => l.text.includes(words));
describe('a host gained in a province, in the lines no game reaches (resolveUnitGainInProvince, P1-10b26)', () => {
  /** A province of realm 1 held by Wulf (a fine tactician) and Odo beside him; Aldric of realm 0 raises a host there. */
  const twoDefenders = () => {
    const b = fresh();
    b.own(b.X, 1);
    const wulf = hero(b, { player: 1, at: b.X, troops: 2, skills: { melee: 2, tactical: 5, march: 1, spy: 0 } });
    const odo = hero(b, { player: 1, at: b.X, troops: 2, skills: { melee: 2, tactical: 0, march: 1, spy: 0 } });
    const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    return { b, wulf, odo, c };
  };
  test('a hero who falls in the line beside the commander of the defence is told so, naming him', () => {
    const { b, wulf, odo, c } = twoDefenders();
    aBattle(true, () => {
      odo.alive = false;
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    expect(theLineThatSays(b, `${odo.name} stood in the battle line`)?.text).toBe(
      `⚔ ${odo.name} stood in the battle line beside ${wulf.name} in the defence of ${b.X.name}, and fell there — the full account is under ${wulf.name}.`,
    );
  });
  test("a beaten defender's hulls left ashore leave his host, and hold the province against the raiser's realm", () => {
    const b = fresh();
    b.own(b.X, 1);
    const d = hero(b, { player: 1, at: b.X, troops: 1, type: 'Galleon Fleet' });
    const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    const hull = must(d.armies[0], 'his galleon');
    aBattle(true, () => {
      b.X.garrisonArmies = [Object.assign(hull, { _navalHold: 1 })];
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    const r0 = must(b.G.players[0], 'a realm').name;
    expect(d.armies).toEqual([]);
    expect(theLineThatSays(b, '⚓')?.text).toContain(`— the ground is not ${r0}'s while it is there`);
    expect([b.X.owner, flagged(b.X)]).toEqual([1, true]);
  });
  test('a contest left hanging: the standing garrison falls in with the defender, posted from the province', () => {
    const b = fresh();
    b.own(b.X, 1);
    const watch = units('Shieldwall Levies', 'Green', ['the Gate Watch']);
    watch.forEach((a) => (a['_fromGarrison'] = true)); // as an older save may hold it
    b.X.garrisonArmies = [...watch];
    const d = hero(b, { player: 1, at: b.X, troops: 2 });
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    aBattle(false, () => {
      b.X._battleUnresolved = true;
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    expect([d.armies.length, d.armies.includes(must(watch[0], 'the watch')), b.X.garrisonArmies]).toEqual([
      3,
      true,
      [],
    ]);
    expect(watch.map((a) => [a['_garrisonOf'], a['_fromGarrison']])).toEqual([[b.X.id, undefined]]);
    expect(allText(b)).toContain(
      `🛡 The standing troops of ${b.X.name} fall in with ${d.name} and fight on at their side as the battle continues.`,
    );
  });
  // The garrison rallies to the defender and fights in his pooled line; the raiser's Control Undead turns one of
  // its companies (the battle stood in: it moves the company to his host, as the spell does). The garrison takes back
  // only the companies still on the defenders' side.
  test('a garrison company the raiser turns in the battle marches with him, and stands in the garrison no longer', () => {
    const b = fresh();
    b.own(b.X, 1);
    const watch = units('Skeleton Warriors', 'Green', ['the Barrow Wardens', 'the Gate Watch']);
    watch.forEach((a) => (a['_fromGarrison'] = true)); // as an older save may hold it
    b.X.garrisonArmies = [...watch];
    const d = hero(b, { player: 1, at: b.X, troops: 2 });
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    const [wardens, gateWatch] = [must(watch[0], 'the wardens'), must(watch[1], 'the watch')];
    let fought = 0;
    aBattle(false, (...a: unknown[]) => {
      fought++;
      const [, attacker, defender] = a as [unknown, Character, Character];
      defender.armies.splice(defender.armies.indexOf(wardens), 1);
      attacker.armies.push(wardens);
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    expect({
      fought,
      inHisHost: c.armies.includes(wardens),
      inTheDefendersHost: d.armies.includes(wardens),
      theGarrison: b.X.garrisonArmies,
      marked: watch.filter((u) => '_fromGarrison' in u),
    }).toEqual({ fought: 1, inHisHost: true, inTheDefendersHost: false, theGarrison: [gateWatch], marked: [] });
  });
  // A garrison with no hero to lead it fights as the province's defenders for the battle; the battle leaves there the
  // companies still standing on its side, and the province's garrison is those (the battle stood in).
  test('an unled garrison that throws the raiser back keeps the companies the battle left it, no fallen or turned one', () => {
    const b = fresh();
    b.own(b.X, 1);
    const [watch, wardens, levies] = units('Skeleton Warriors', 'Green', [
      'the Gate Watch',
      'the Barrow Wardens',
      'the Mill Levies',
    ]);
    b.X.garrisonArmies = [must(watch, 'the watch'), must(wardens, 'the wardens'), must(levies, 'the levies')];
    const theNeutralDefendersItWasKnownFor = units('Goblin Horde', 'Green', ['an old report']);
    b.X.neutralDefenders = theNeutralDefendersItWasKnownFor;
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    aBattle(false, () => {
      Object.assign(must(levies, 'the levies'), { _died: true }); // the levies fall
      c.armies.push(must(wardens, 'the wardens')); // the raiser's Control Undead turns the wardens
      b.X.neutralDefenders = [must(watch, 'the watch')];
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    expect({
      owner: b.X.owner,
      theGarrison: b.X.garrisonArmies,
      neutralDefenders: b.X.neutralDefenders,
      wardensAreHis: c.armies.includes(must(wardens, 'the wardens')),
    }).toEqual({
      owner: 1,
      theGarrison: [watch],
      neutralDefenders: theNeutralDefendersItWasKnownFor,
      wardensAreHis: true,
    });
  });
  test('an unled garrison overwhelmed: a company the raiser turned is not told among the overwhelmed, and leaves no grave', () => {
    const b = fresh();
    b.own(b.X, 1);
    const [watch, wardens] = units('Skeleton Warriors', 'Green', ['the Gate Watch', 'the Barrow Wardens']);
    b.X.garrisonArmies = [must(watch, 'the watch'), must(wardens, 'the wardens')];
    const theGraves: { unitName?: string }[] = [];
    b.X['battleGraves'] = theGraves;
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    aBattle(true, () => {
      c.armies.push(must(wardens, 'the wardens'));
      b.X.neutralDefenders = [must(watch, 'the watch')];
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    const told = must(theLineThatSays(b, 'the Gate Watch'), 'the line of the overwhelmed').text;
    expect({
      owner: b.X.owner,
      tellsOfTheWardens: told.includes('the Barrow Wardens'),
      graves: theGraves.length,
      wardensAreHis: c.armies.includes(must(wardens, 'the wardens')),
    }).toEqual({ owner: 0, tellsOfTheWardens: false, graves: 1, wardensAreHis: true });
  });
  test('a guard slain before the battle leaves his troops as a leaderless garrison: thrown back, or beaten and holding', () => {
    for (const won of [false, true]) {
      const b = fresh();
      const g = hero(b, { player: null, at: b.X, troops: 2, quality: 'Green' });
      Object.assign(g, { name: 'Ulric', _isNeutralGuard: true });
      const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
      aBattle(won, () => {
        g.alive = false;
      });
      withDice(engine, [0.999], () => resolveUnitGainInProvince(b.tc, c, b.X, PH));
      expect([g.armies, g._isNeutralGuard, b.X.npcArmies, leaderless(b.X)]).toEqual([[], false, 2, true]);
      expect(b.X.neutralDefenders.map((a) => a.unitName)).toEqual(
        b.X.neutralDefenders.map((_, i) => `Men-at-Arms #${String(g.id)}.${String(i)}`),
      );
      // beaten, each survivor's fate is told to the raiser's realm
      const held = b.lines().filter((l) => l.text.includes('hold their ground unbroken'));
      expect(held.map((l) => l.targets)).toEqual(won ? [[0], [0]] : []);
    }
  });
  test("on ground nobody owns, a battle against another realm's host is told as against that realm's", () => {
    const b = fresh();
    hero(b, { player: 1, at: b.X, troops: 2 });
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    const told: unknown[] = [];
    aBattle(true);
    standIn({
      emitBattle: (...a: unknown[]) => {
        told.push(...(a[1] as { narrative: unknown[] }).narrative);
      },
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    const r1 = must(b.G.players[1], 'a realm').name;
    expect(told.map(wordsOf)).toContain(
      `➡️ ${c.name} (${must(b.G.players[0], 'a realm').name}) turns a newly-gathered host on ${b.X.name}, held by ${r1} — a battle is initiated.`,
    );
  });
  test("the Last Rites (R-303): a Divine realm's garrison overwhelmed as its holy province falls leaves no grave", () => {
    // realm 1 (Divine) holds X, consecrated or not; its garrison of two is overwhelmed as a host gained there wins
    const theFallOf = (holy: boolean) => {
      const b = fresh();
      b.G.players.forEach((pl, i) => {
        (pl as { alignment?: string }).alignment = i === 1 ? 'Divine' : 'Neutral';
      });
      b.own(b.X, 1);
      must(b.G.players[1], 'realm 1')['consecratedProvIds'] = holy ? [b.X.id] : [];
      const theGraves: unknown[] = [];
      b.X['battleGraves'] = theGraves;
      b.X.garrisonArmies = units('Shieldwall Levies', 'Green', ['the Gate Watch', 'the Wall Watch']);
      const c = hero(b, { player: 0, at: b.X, troops: 2 });
      aBattle(true);
      resolveUnitGainInProvince(b.tc, c, b.X, PH);
      return {
        graves: theGraves.length,
        rites: b.lines().filter((l) => l.text.includes('Last Rites')).length,
      };
    };
    expect({ holy: theFallOf(true), notHoly: theFallOf(false) }).toEqual({
      holy: { graves: 0, rites: 1 },
      notHoly: { graves: 2, rites: 0 },
    });
  });
  // As the stalled battle's (below), for a host gained in the province.
  test('a leaderless garrison beaten whose pinned survivors then all flee: the province is his, and contested no longer', () => {
    const b = fresh();
    b.X._leaderlessDefenders = true;
    b.X.neutralDefenders = units('Shieldwall Levies', 'Green', ['Levy L1', 'Levy L2']);
    b.X.npcArmies = 2;
    b.X['_battleBegunBy'] = 0;
    const c = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    let fought = 0;
    aBattle(true, () => {
      fought++;
      b.X._battleUnresolved = true;
    });
    withDice(engine, [0], () => resolveUnitGainInProvince(b.tc, c, b.X, PH));
    expect([fought, b.X.owner, flagged(b.X), b.X['_battleBegunBy']]).toEqual([1, 0, false, undefined]);
  });
  test('a leaderless garrison gone though the raiser was thrown back is leaderless no longer', () => {
    const b = fresh();
    b.X._leaderlessDefenders = true;
    b.X.neutralDefenders = units('Shieldwall Levies', 'Green', ['Levy L1']);
    const c = hero(b, { player: 0, at: b.X, troops: 2 });
    aBattle(false, () => {
      b.X.neutralDefenders = [];
    });
    resolveUnitGainInProvince(b.tc, c, b.X, PH);
    expect(leaderless(b.X)).toBe(false);
  });
});

describe('a stalled battle, in the lines no game reaches (resolveStalledBattles, P1-10b26)', () => {
  /** Aldric of realm 0 presses Ulric's guard again on unowned ground, beside two provinces of his own. */
  const aGuardPressedAgain = () => {
    const b = fresh();
    const [A, B] = [must(b.ring1[0], 'a neighbour'), must(b.ring1[1], 'a neighbour')];
    b.ring1.forEach((p) => {
      b.own(p, 1);
    });
    b.own(A, 0);
    b.own(B, 0);
    A['tax'] = 9;
    B['tax'] = 1;
    const c = hero(b, { player: 0, at: b.X, troops: 3 });
    const g = hero(b, { player: null, at: b.X, troops: 2, quality: 'Green' });
    Object.assign(g, { name: 'Ulric', _isNeutralGuard: true });
    const intel = [...g.armies];
    b.X.neutralDefenders = intel;
    b.X.npcArmies = 2;
    b.X._battleUnresolved = true;
    return { b, A, B, c, g, intel };
  };
  test('thrown back, he falls back to the ground he came from, though the other is richer; else to the richest', () => {
    for (const from of [true, false]) {
      const { b, A, B, c } = aGuardPressedAgain();
      if (from) c['_attackedFrom'] = B.id;
      const dest = from ? B : A;
      aBattle(false);
      resolveStalledBattles(b.tc, PH);
      expect([c.location, b.X.characters.includes(c.id), dest.characters.includes(c.id)]).toEqual([
        dest.id,
        false,
        true,
      ]);
      expect(allText(b)).toContain(`${c.name} breaks off and retreats to ${dest.name}.`);
    }
  });
  test('thrown back, the intel the province held is put back as it was', () => {
    const { b, intel } = aGuardPressedAgain();
    aBattle(false);
    resolveStalledBattles(b.tc, PH);
    expect(b.X.neutralDefenders).toBe(intel);
  });
  test("a guard beaten again whose survivors hold: the province's count of defenders is theirs", () => {
    const { b, g } = aGuardPressedAgain();
    aBattle(true);
    withDice(engine, [0.999], () => {
      resolveStalledBattles(b.tc, PH);
    });
    expect([g.armies.length, b.X.npcArmies, b.X.neutralDefenders.length, flagged(b.X)]).toEqual([2, 2, 2, true]);
  });
  test('a guard beaten with none left: the realm gains its tax in merit, its hero too unless he fell, and takes it', () => {
    for (const fell of [false, true]) {
      const { b, c } = aGuardPressedAgain();
      const realm = must(b.G.players[0], 'a realm');
      Object.assign(realm, { alignment: 'Evil', merits: 0 });
      b.X['tax'] = 3;
      if (fell) Object.assign(c, { alive: false, _leaderlessHost: true });
      aBattle(true, () => {
        b.X.neutralDefenders = [];
      });
      resolveStalledBattles(b.tc, PH);
      expect([b.X.owner, realm['merits'], c['merits']]).toEqual([0, 3, fell ? 0 : 3]);
    }
  });
  // The battle pins the guard's survivors ("nowhere to retreat") and flags the province; then the last of them
  // flee, and the province is his. It is contested no longer, and nobody's battle is begun there.
  test('a guard beaten whose pinned survivors then all flee: the province is his, and contested no longer', () => {
    const { b } = aGuardPressedAgain();
    b.X['_battleBegunBy'] = 0;
    let fought = 0;
    aBattle(true, () => {
      fought++;
      b.X._battleUnresolved = true;
    });
    // every survivor flees (a die under 35%)
    withDice(engine, [0], () => {
      resolveStalledBattles(b.tc, PH);
    });
    expect([fought, b.X.owner, flagged(b.X), b.X['_battleBegunBy']]).toEqual([1, 0, false, undefined]);
  });
  test('…but a host of a realm at war with him still standing there keeps the province contested', () => {
    const { b } = aGuardPressedAgain();
    b.X['_battleBegunBy'] = 0;
    hero(b, { player: 1, at: b.X, troops: 1 });
    aBattle(true, () => {
      b.X._battleUnresolved = true;
    });
    withDice(engine, [0], () => {
      resolveStalledBattles(b.tc, PH);
    });
    expect([b.X.owner, flagged(b.X)]).toEqual([0, true]);
  });
  test("thrown back, the lines a naval split writes are told to his realm in the battle's phase", () => {
    const { b, c } = aGuardPressedAgain();
    aBattle(false);
    standIn({
      navalSplitRetreat: (...a: unknown[]) => {
        (a[4] as unknown[]).push({
          kind: 'a beaten force at sea has too few hulls left to fall back',
          sideName: { heroName: c.name, leaderless: false },
          provinceName: b.X.name,
        });
        return 'stay';
      },
    });
    resolveStalledBattles(b.tc, PH + 1);
    const l = theLineThatSays(b, 'too few hulls left afloat');
    expect([l?.phase, l?.targets, l?.charId]).toEqual([PH + 1, [0], c.id]);
  });
  test("thrown back and pinned, why he can't fall back by sea is told in the battle's phase", () => {
    const { b, A, B } = aGuardPressedAgain();
    b.own(A, 1);
    b.own(B, 1);
    aBattle(false);
    standIn({
      seaTrapLine: (side: unknown) => ({
        kind: 'a beaten force at sea has too few hulls left to fall back',
        sideName: side,
        provinceName: b.X.name,
      }),
    });
    resolveStalledBattles(b.tc, PH + 1);
    expect(theLineThatSays(b, 'too few hulls left afloat')?.phase).toBe(PH + 1);
    expect(flagged(b.X)).toBe(true);
  });
  test("the winner's realm by its name, held off by the beaten side's hulls ashore, in the battle's phase", () => {
    const b = fresh();
    b.own(b.X, 1);
    const c = hero(b, { player: 0, at: b.X, troops: 2, land: 2 });
    hero(b, { player: 1, at: b.X, troops: 2, land: 2 });
    b.X._battleUnresolved = true;
    aBattle(true, (...a: unknown[]) => {
      (a[2] as Character).armies = [];
      b.X.garrisonArmies = [
        { type: 'Galleon Fleet', quality: 'Average', race: 'Human', unitName: 'the Harbour Fleet', _navalHold: 1 },
      ];
    });
    resolveStalledBattles(b.tc, PH + 1);
    const hold = theLineThatSays(b, '⚓');
    const r0 = must(b.G.players[0], 'a realm').name;
    expect(hold?.text).toContain(`— the ground is not ${r0}'s while it is there`);
    expect([hold?.phase, b.X.owner, c.location]).toEqual([PH + 1, 1, b.X.id]);
  });
  test('two warring hosts: the winner of the stand-off, of an Evil realm, takes it as he secures it', () => {
    const b = fresh();
    b.own(b.X, 1);
    hero(b, { player: 0, at: b.X, troops: 2, land: 2 });
    hero(b, { player: 1, at: b.X, troops: 2, land: 2 });
    must(b.G.players[0], 'a realm')['alignment'] = 'Evil';
    b.X._battleUnresolved = true;
    aBattle(true, (...a: unknown[]) => {
      (a[2] as Character).armies = [];
    });
    resolveStalledBattles(b.tc, PH);
    expect(b.X.owner).toBe(0);
  });
  // R-165: Varn (realm 1) and Lady Wren (realm 0) are at war; their hosts fight on Highmere, Queen Isolde's (realm 2:
  // Wren's ally, at peace with Varn). Whoever wins, and the loser's host is gone, Highmere stays Isolde's, as a lone
  // survivor there already leaves it.
  test.each([
    ['Varn wins', 1],
    ['Lady Wren wins', 0],
  ])("on a third realm's land the winner of the stand-off leaves the province to its owner (%s)", (_who, winner) => {
    const b = fresh();
    b.own(b.X, 2);
    const wren = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite', land: 2 });
    const varn = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green', land: 2 });
    b.X._battleUnresolved = true;
    // Wren's is the stronger host, so she attacks: she wins when Wren is the winner
    aBattle(winner === 0, (...a: unknown[]) => {
      (a[winner === 0 ? 2 : 1] as Character).armies = [];
    });
    resolveStalledBattles(b.tc, PH);
    expect([
      b.X.owner,
      b.G.players[2]?.provinces.includes(b.X.id),
      b.G.players[winner]?.provinces.includes(b.X.id),
      (winner === 0 ? varn : wren).armies.length,
      allText(b).includes(`secures ${b.X.name}`),
    ]).toEqual([2, true, false, 0, false]);
  });
  // R-165 keeps the province for a third realm at war with neither (the lone survivor's rule, the war fronts' note): had
  // Isolde been at war with Varn, his win takes Highmere, as a lone host of his left there would.
  test("on a third realm's land at war with the winner, the winner of the stand-off takes it (Varn wins)", () => {
    const b = fresh();
    b.G.relations['1-2'] = 'enemy';
    b.own(b.X, 2);
    const wren = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite', land: 2 });
    hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green', land: 2 });
    b.X._battleUnresolved = true;
    // Wren's is the stronger host, so she attacks, and loses
    aBattle(false, (...a: unknown[]) => {
      (a[1] as Character).armies = [];
    });
    resolveStalledBattles(b.tc, PH);
    expect([
      b.X.owner,
      b.G.players[2]?.provinces.includes(b.X.id),
      b.G.players[1]?.provinces.includes(b.X.id),
      wren.armies.length,
      allText(b).includes(`secures ${b.X.name}`),
    ]).toEqual([1, false, true, 0, true]);
  });
  // …but not while Highmere's own garrison still stands. Varn has won the stand-off; the Gate Watch never
  // fought, so Highmere stays Isolde's and contested, and the next phase's sweep finds Varn alone there and storms it.
  test("on a third realm's land at war with the winner, its garrison still standing: the winner doesn't take it, and storms the garrison the next phase", () => {
    const b = fresh();
    b.G.relations['1-2'] = 'enemy';
    b.own(b.X, 2);
    b.X.garrisonArmies = units('Shieldwall Levies', 'Green', ['the Gate Watch']);
    hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite', land: 2 });
    const varn = hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green', land: 2 });
    b.X._battleUnresolved = true;
    const fought: string[] = [];
    // Wren's is the stronger host, so she attacks, and loses; then Varn's battle against the garrison is won
    aBattle(false, (...a: unknown[]) => {
      fought.push('the stand-off');
      (a[1] as Character).armies = [];
    });
    resolveStalledBattles(b.tc, PH);
    expect([
      fought,
      b.X.owner,
      b.G.players[2]?.provinces.includes(b.X.id),
      b.G.players[1]?.provinces.includes(b.X.id),
      flagged(b.X),
      b.X.garrisonArmies.map((a) => a.unitName),
      allText(b).includes(`secures ${b.X.name}`),
    ]).toEqual([['the stand-off'], 2, true, false, true, ['the Gate Watch'], false]);
    expect(allText(b)).toContain(
      `⚔ ${varn.name} has the better of the fighting in ${b.X.name}, but its garrison still mans the walls — the province is not yet taken.`,
    );
    aBattle(true, (...a: unknown[]) => {
      fought.push(a[1] === varn && a[2] === b.X ? 'Varn against the garrison' : 'another battle');
      b.X.neutralDefenders = [];
    });
    resolveStalledBattles(b.tc, PH + 1);
    expect([fought, b.X.owner, b.X.garrisonArmies, flagged(b.X)]).toEqual([
      ['the stand-off', 'Varn against the garrison'],
      1,
      [],
      false,
    ]);
  });
  // a garrison that is dead, disbanded or only hulls stranded ashore is no garrison standing: he takes it (the hulls
  // hold it by their own rule)
  test('…a garrison whose every company is dead or disbanded holds nothing: the winner takes it', () => {
    const b = fresh();
    b.G.relations['1-2'] = 'enemy';
    b.own(b.X, 2);
    b.X.garrisonArmies = [
      { ...must(units('Shieldwall Levies', 'Green', ['the Gate Watch'])[0], 'a company'), _died: true },
      { ...must(units('Shieldwall Levies', 'Green', ['the Night Watch'])[0], 'a company'), _disbanded: true },
    ];
    hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite', land: 2 });
    hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green', land: 2 });
    b.X._battleUnresolved = true;
    aBattle(false, (...a: unknown[]) => {
      (a[1] as Character).armies = [];
    });
    resolveStalledBattles(b.tc, PH);
    expect([b.X.owner, allText(b).includes(`secures ${b.X.name}`)]).toEqual([1, true]);
  });
});

describe('a war front, in the lines no game reaches (resolveWarFronts, P1-10b26)', () => {
  test("a host on enemy ground: its realm and the owner's named; a second column waits once the first leaves it hanging", () => {
    const b = fresh();
    b.own(b.X, 1);
    hero(b, { player: 1, at: b.X, troops: 2 });
    const first = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    hero(b, { player: 0, at: b.X, troops: 1, quality: 'Green' });
    startOfTurnAtWar(b);
    let battles = 0;
    aBattle(false, () => {
      battles++;
      b.X._battleUnresolved = true;
    });
    resolveWarFronts(b.tc, 0);
    const [r0, r1] = [0, 1].map((p) => must(b.G.players[p], 'a realm').name);
    expect(battles).toBe(1);
    const told = theLineThatSays(b, 'War stands between')?.text ?? '';
    expect(
      told.startsWith(
        `⚔ War stands between ${String(r0)} and ${String(r1)}, and ${first.name} (${String(r0)}) has held 6 units`,
      ),
    ).toBe(true);
    expect(told.endsWith(`the host turns on the province of ${String(r1)}.`)).toBe(true);
  });
  test('a second column assaults in its turn once the first is thrown back and the fight is settled, not left hanging', () => {
    const b = fresh();
    b.own(b.X, 1);
    hero(b, { player: 1, at: b.X, troops: 2 });
    const first = hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    const second = hero(b, { player: 0, at: b.X, troops: 1, quality: 'Green' });
    startOfTurnAtWar(b);
    const assailants: string[] = [];
    aBattle(false, (_tc, c) => {
      assailants.push((c as Character).name);
    });
    resolveWarFronts(b.tc, 0);
    expect([assailants, b.X._hadBattleThisTurn, flagged(b.X)]).toEqual([[first.name, second.name], true, false]);
  });
  test("on a third realm's land the two hosts fight there, and no other province's contest is fought", () => {
    const b = fresh();
    b.own(b.X, 2);
    hero(b, { player: 0, at: b.X, troops: 6, quality: 'Elite' });
    hero(b, { player: 1, at: b.X, troops: 1, quality: 'Green' });
    startOfTurnAtWar(b);
    const Y = must(b.ring2[0], 'a province further off');
    hero(b, { player: 0, at: Y, troops: 2 });
    hero(b, { player: 1, at: Y, troops: 2 });
    Y._battleUnresolved = true;
    let battles = 0;
    aBattle(true, () => {
      battles++;
    });
    resolveWarFronts(b.tc, 0);
    expect([battles, flagged(Y), allText(b).includes(`unfinished battle for ${Y.name}`)]).toEqual([1, true, false]);
  });
});
/** Lists the war fronts as the turn does when it begins (as `startOfTurn` in the war fronts' cases above). */
function startOfTurnAtWar(b: Board) {
  const at = b.tc['_warFrontAtStart'] as Map<number, number>;
  const provs = b.tc['_warFrontProvs'] as Set<number>;
  warFrontThreats(b.tc).forEach(({ c, prov }) => {
    if (!prov._battleUnresolved) at.set(c.id, prov.id);
  });
  at.forEach((pid) => provs.add(pid));
}
