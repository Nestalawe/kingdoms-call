// A computer realm weighs a host of another realm's hero, or of a hero of no realm, that it sees as its report gives it
// (R-043, a maintainer's answer of 4 December): the size band of his force; on its own land, and a guard's on
// ground it has visited, how many companies he leads; his companies themselves only in a province its spies saw last
// turn, or as its spies saw them when they learned of him lately (theCompaniesOfAHostAsTheRealmSeesThem). The estimates ask it: botEnemyChars, botEnemyDefence, botTargetDefence,
// botDefenceNeed, botPins, and the muster's triage and evacuation. Each case stands a rival host of three companies in
// sight, once Green and once Elite: the report names the same band for both, so each estimate gives the same answer; one that
// differs still weighs his companies as the world holds them. A company it can't make out weighs the bots' one value
// for a unit they can't see, the weight botGuessDefence prices a counted guard at. A race counts only where
// the report shows it: none of another realm, a rival hero's as its record of heroes met names it, a sea's beasts as
// its map shows them. A fleet weighs an open sea and a landing coast, an airborne column its target and an
// admiral the sea he blockades by its wealth as the realm's picture of it holds it. A fleet or a flying column
// crosses an unheld sea by the beasts its map shows, in sight or as last seen, open water as unguarded (R-210).
// Level 1 (unit): the helpers and the muster called directly on the engine's modules, on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: they read a whole world and the realm's
// view of it.
import { beforeAll, describe, expect, test } from 'vitest';
import { aBotBoard, type BotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import {
  botBattleForce,
  botEffForce,
  botForceStrength,
  botTheNeighbourOnTheMap,
  botTargetDefence,
  theCompaniesOfAHostAsTheRealmSeesThem,
  theCompaniesTheBandOfAHostOfThisSizeIsReckonedAt,
} from '../../src/engine/bots/intel.ts';
import { botDefenceNeed, botEnemyChars, botEnemyDefence, botMoveOrder } from '../../src/engine/bots/strategy.ts';
import { botPins, runBotPhaseOne } from '../../src/engine/bots/phase-one.ts';
import { botAirStrike, botMasteryPre, botSeaStrike } from '../../src/engine/bots/missions.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';
import { aCopyMadeThroughJson } from '../../src/engine/rules-on-plain-values/a-copy-made-through-json-and-typed-as-its-original.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import {
  THE_NEWEST_WEIGHTS_OF_THE_BOTS,
  whileTheseSeatsArePlayed,
  whileThisRealmsSeatPlays,
} from '../../src/engine/bots/the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const A_COMPANY_IT_CANNOT_MAKE_OUT = 'a company the realm has not made out';

interface AStaging {
  /** The realm that holds the middle province (none: unowned). */
  holder?: number | null;
  /** The rival's realm (null: a hero of no realm). */
  rival?: number | null;
  /** Realm 0's spies saw the middle province last turn. */
  provinceSpied?: boolean;
  /** Realm 0's spies learned of the rival this many turns ago. */
  heroSpiedTurnsAgo?: number;
  /** What they saw of his companies then (none: Clairvoyance, which shows no companies). */
  heroSpiedCompanies?: readonly { type: string; quality: string; unitName: string }[];
  /** Realm 0 has visited the middle province. */
  visited?: boolean;
  /** The rival is the province's neutral guard. */
  guard?: boolean;
  /** Realm 0's own hero in the middle, unarmed: its eyes there (false: none). */
  itsEyes?: boolean;
  /** Anything else on the board, before the world is kept. */
  more?: (b: BotBoard) => void;
}
/** A board on turn 12: a rival host of three companies of `quality` in the middle province, realm 0 at war with realm
 *  1, the world kept as the last turn ended. */
function aRivalHostInSight(quality: string, s: AStaging = {}) {
  const b = aBotBoard(SEED);
  b.G.turn = 12;
  b.own(b.X, s.holder ?? null);
  if (s.itsEyes !== false) b.hero({ player: 0, at: b.X });
  const rival = b.hero({ player: s.rival === undefined ? 1 : s.rival, at: b.X, troops: 3 });
  rival.armies = rival.armies.map((a) => ({ ...a, quality }));
  const me = b.must(b.G.players[0], 'realm 0');
  // both realms' alignment and race pinned: two boards of one seed may deal them differently, and each case compares
  // two boards (Shield of the Realm, kinship)
  for (const realm of b.G.players) Object.assign(realm, { alignment: 'Neutral', race: 'Human' });
  if (s.provinceSpied) me['_spiedProvincesThisTurn'] = [b.X.id];
  if (s.heroSpiedTurnsAgo != null)
    me['_spiedHeroSkills'] = {
      [rival.id]: {
        turn: 12 - s.heroSpiedTurnsAgo,
        skills: { ...rival.skills },
        ...(s.heroSpiedCompanies ? { armies: s.heroSpiedCompanies } : {}),
      },
    };
  if (s.visited) b.X['visitedBy'] = [0];
  if (s.guard) rival['_isNeutralGuard'] = true;
  s.more?.(b);
  const G: GameState = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const him = b.must(
    G.characters.find((c) => c.id === rival.id),
    'the rival',
  );
  const X = b.must(G.world.provinces[b.X.id], 'the middle province');
  return { b, G, him, X };
}
const theKindsOf = (units: readonly { type: string; quality?: string | null | undefined }[]) =>
  units.map((u) => `${u.type} ${String(u.quality)}`);

describe('a computer realm weighs a rival host it sees by the band its report names', () => {
  test("the band's reckoning: its middle, rounded; a vast host at its least", () => {
    expect([0, 1, 2, 3, 5, 6, 9, 10, 15, 16, 40].map(theCompaniesTheBandOfAHostOfThisSizeIsReckonedAt)).toEqual([
      0, 2, 2, 4, 4, 8, 8, 13, 13, 16, 16,
    ]);
  });

  describe('a rival host of three Elite companies in sight, staged once for both cases (neither changes it)', () => {
    let staged: ReturnType<typeof aRivalHostInSight> | undefined;
    beforeAll(() => {
      staged = aRivalHostInSight('Elite');
    });
    const theStaging = () => {
      if (!staged) throw new Error('could not stage: no rival host in sight');
      return staged;
    };

    test("a company it can't make out weighs the bots' one value for a unit they can't see, read from the seat in play (B-17cq)", () => {
      const { G, him, X } = theStaging();
      const newest = THE_NEWEST_WEIGHTS_OF_THE_BOTS.weights;
      /** The host's strength by each estimate (plain, under his lead, in battle), playing a seat that values a unit the
       *  bots can't see at `value`. */
      const itsStrengthsWithTheValue = (value: number) =>
        whileTheseSeatsArePlayed(
          new Map([
            [
              0,
              {
                ...THE_NEWEST_WEIGHTS_OF_THE_BOTS,
                weights: {
                  ...newest,
                  battleStrength: { ...newest.battleStrength, theStrengthOfAUnitTheBotsCantSee: value },
                },
              },
            ],
          ]),
          () =>
            whileThisRealmsSeatPlays(0, () => {
              const companies = theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him);
              return {
                plain: botForceStrength(companies),
                underHisLead: botEffForce(theInputAComputerRealmPlansFrom(G, 0), him, companies, 0),
                inBattle: botBattleForce(theInputAComputerRealmPlansFrom(G, 0), him, companies, X.terrain, {
                  viewerPi: 0,
                }),
              };
            }),
        );
      expect(newest.battleStrength.theStrengthOfAUnitTheBotsCantSee, 'the value, by a maintainer').toBe(6);
      const atSix = itsStrengthsWithTheValue(6);
      const atSeven = itsStrengthsWithTheValue(7);
      expect(atSix.plain, 'four companies at the newest value').toBe(24);
      expect(atSix.underHisLead, 'under his lead, at the newest value').toBe(24);
      expect(atSeven.plain, 'four companies, a seat valuing such a unit at 7').toBe(28);
      expect(atSeven.underHisLead, 'under his lead, at 7').toBe(28);
      expect(atSeven.inBattle, 'in battle, more at 7 than at 6').toBeGreaterThan(atSix.inBattle);
    });

    test('a rival host it sees where its report names only his band: the companies it reckons, none made out', () => {
      const { G, him } = theStaging();
      expect(theKindsOf(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him))).toEqual(
        Array.from({ length: 4 }, () => `${A_COMPANY_IT_CANNOT_MAKE_OUT} Average`),
      );
    });
  });

  test('a host of a hero of no realm is reckoned by his band too, though his skills are known on sight', () => {
    const { G, him } = aRivalHostInSight('Elite', { rival: null });
    expect(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him)).toHaveLength(4);
    expect(
      theKindsOf(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him))[0],
    ).toContain(A_COMPANY_IT_CANNOT_MAKE_OUT);
  });

  test('a rival host it sees in a province its spies saw last turn: his companies as they are', () => {
    const { G, him } = aRivalHostInSight('Elite', { provinceSpied: true });
    expect(theKindsOf(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him))).toEqual(
      Array.from({ length: 3 }, () => 'Men-at-Arms Elite'),
    );
  });

  test('a rival host it sees on its own land: as many companies as he leads, none made out', () => {
    const { G, him } = aRivalHostInSight('Elite', { holder: 0 });
    expect(theKindsOf(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him))).toEqual(
      Array.from({ length: 3 }, () => `${A_COMPANY_IT_CANNOT_MAKE_OUT} Average`),
    );
  });

  test("a guard's host on ground it has visited: as many companies as he leads, none made out", () => {
    const { G, him } = aRivalHostInSight('Elite', { rival: null, guard: true, visited: true });
    expect(theKindsOf(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him))).toEqual(
      Array.from({ length: 3 }, () => `${A_COMPANY_IT_CANNOT_MAKE_OUT} Average`),
    );
  });

  test('a wanderer, no guard, on ground it has visited: reckoned by his band', () => {
    const { G, him } = aRivalHostInSight('Elite', { rival: null, visited: true });
    expect(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him)).toHaveLength(4);
  });

  test('a rival its spies learned of lately: his companies as they saw them then', () => {
    const { G, him } = aRivalHostInSight('Elite', {
      heroSpiedTurnsAgo: 2,
      heroSpiedCompanies: [
        { type: 'Shieldwall Levies', quality: 'Green', unitName: 'Levies one' },
        { type: 'Shieldwall Levies', quality: 'Green', unitName: 'Levies two' },
      ],
    });
    expect(theKindsOf(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him))).toEqual([
      'Shieldwall Levies Green',
      'Shieldwall Levies Green',
    ]);
  });

  test('a rival its Clairvoyance watched lately, which shows no companies: reckoned by his band', () => {
    const { G, him } = aRivalHostInSight('Elite', { heroSpiedTurnsAgo: 2 });
    expect(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him)).toHaveLength(4);
  });

  test('a rival its spies learned of too long ago: reckoned by his band again', () => {
    const { G, him } = aRivalHostInSight('Elite', {
      heroSpiedTurnsAgo: 11,
      heroSpiedCompanies: [{ type: 'Shieldwall Levies', quality: 'Green', unitName: 'Levies one' }],
    });
    expect(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him)).toHaveLength(4);
  });

  test("its own hero's host: his companies as they are", () => {
    const { G, him } = aRivalHostInSight('Elite', { rival: 0 });
    expect(theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him)).toHaveLength(3);
  });

  test('botEnemyChars weighs a rival host in sight by his band', () => {
    const [green, elite] = (['Green', 'Elite'] as const).map((q) => {
      const { G, X } = aRivalHostInSight(q);
      return botEnemyChars(theInputAComputerRealmPlansFrom(G, 0), X);
    });
    expect(green?.units, 'the companies it reckons').toBe(4);
    expect(green?.force, 'his force').toBeGreaterThan(0);
    expect(elite?.force, 'his force, Elite as Green').toBe(green?.force);
  });

  test("botEnemyDefence weighs a rival's host defending his province by his band", () => {
    const [green, elite] = (['Green', 'Elite'] as const).map((q) => {
      const { G, X } = aRivalHostInSight(q, { holder: 1 });
      return botEnemyDefence(theInputAComputerRealmPlansFrom(G, 0), X, 1, 0);
    });
    expect(green).toBeGreaterThan(0);
    expect(elite).toBe(green);
  });

  test("botTargetDefence weighs a rival's host defending his province by his band", () => {
    const [green, elite] = (['Green', 'Elite'] as const).map((q) => {
      const { G, X } = aRivalHostInSight(q, { holder: 1 });
      return botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), X);
    });
    expect(green).toBeGreaterThan(0);
    expect(elite).toBe(green);
  });

  test("botTargetDefence weighs a guard's host on unowned ground by his band", () => {
    const [green, elite] = (['Green', 'Elite'] as const).map((q) => {
      const { G, X } = aRivalHostInSight(q, { rival: null });
      return botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), X);
    });
    expect(green).toBeGreaterThan(0);
    expect(elite).toBe(green);
  });

  test('botDefenceNeed weighs a rival host in sight beside its land by his band', () => {
    const [green, elite] = (['Green', 'Elite'] as const).map((q) => {
      let ours = -1;
      const { G } = aRivalHostInSight(q, {
        more: (b) => {
          const P = b.must(b.ring1[0], 'a province beside the middle');
          b.own(P, 0);
          ours = P.id;
        },
      });
      return botDefenceNeed(theInputAComputerRealmPlansFrom(G, 0), G.world.provinces[ours]);
    });
    expect(green).toBeGreaterThan(0);
    expect(elite).toBe(green);
  });

  test("botPins pins a rival host in sight that its host beside can't beat, by his band", () => {
    // its host of two companies beside (16) beats three Green companies weighed as they are (12, at the edge 14.4), but
    // not the four the band reckons (32)
    const pinned = (['Green', 'Elite'] as const).map((q) => {
      let caster = -1;
      const { G, X } = aRivalHostInSight(q, {
        more: (b) => {
          const K = b.must(b.ring1[0], 'a province beside the middle');
          caster = b.hero({ player: 0, at: K, skills: { elemental: 1, melee: 1 } }).id;
          b.hero({ player: 0, at: K, troops: 2 });
        },
      });
      return botPins(theInputAComputerRealmPlansFrom(G, 0)).get(X.id) === caster;
    });
    expect(pinned).toEqual([true, true]);
  });

  test("the muster's evacuation weighs a rival host in sight beside its king by his band", () => {
    // its host with the king, a company of Men-at-Arms and one of Shieldwall Levies (20), outweighs three Green companies
    // weighed as they are (18), but not the four the band reckons, each at the value of a company it can't see (24):
    // the king leaves in Spring
    const theKingsFirstOrders = (['Green', 'Elite'] as const).map((q) => {
      const his = { id: -1 };
      const { G } = aRivalHostInSight(q, {
        more: (b) => {
          const P = b.must(b.ring1[0], 'a province beside the middle');
          his.id = b.hero({ player: 0, at: P, king: true }).id;
          const itsHost = b.hero({ player: 0, at: P, troops: 2 });
          itsHost.armies = itsHost.armies.map((a, k) => (k === 1 ? { ...a, type: 'Shieldwall Levies' } : a));
          const refuge = b.must(
            b.nbrs(P).find((p) => p.id !== b.X.id && p.terrain !== 'sea'),
            'a province to withdraw to',
          );
          b.own(refuge, 0);
        },
      });
      G.turnOrders[String(his.id)] = [null, null, null, null, null];
      runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'muster');
      const hisOrders: readonly unknown[] = G.turnOrders[String(his.id)] ?? [];
      const first = (hisOrders[0] ?? {}) as { action?: string };
      return String(first.action);
    });
    expect(theKingsFirstOrders[0], 'he leaves in Spring').toBe('move');
    expect(theKingsFirstOrders[1], 'the same, Elite as Green').toBe(theKingsFirstOrders[0]);
  });

  test.each([
    ['standing with its host', 'here'],
    ['standing next door', 'beside'],
  ] as const)("the muster's triage weighs a rival host in sight %s by his band", (_where, where) => {
    const theOrders = (['Green', 'Elite'] as const).map((q) => {
      const ours = { id: -1 };
      const { G } = aRivalHostInSight(q, {
        itsEyes: where === 'beside',
        more: (b) => {
          const at = where === 'here' ? b.X : b.must(b.ring1[0], 'a province beside the middle');
          ours.id = b.hero({ player: 0, at, troops: 2, skills: { melee: 1 } }).id;
          // the Strategist's title goes to a hero of realm 2's far from the middle, so it lifts neither host here (the
          // battle's Tactical, which the bots weigh: KD-477)
          const farAway = b.must(
            b.G.world.provinces.find(
              (p) => p.terrain !== 'sea' && p !== b.X && !b.ring1.includes(p) && !b.ring2.includes(p),
            ),
            'a province far from the middle',
          );
          b.hero({ player: 2, at: farAway, skills: { tactical: 5 } });
          // a province of its own to withdraw to
          const refuge = b.must(
            b.nbrs(at).find((p) => p.id !== b.X.id && p.id !== at.id && p.terrain !== 'sea'),
            'a province to withdraw to',
          );
          b.own(refuge, 0);
        },
      });
      G.turnOrders[String(ours.id)] = [null, null, null, null, null];
      runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'muster');
      // its first order's kind and the word its reason starts with (the worlds' names differ from board to board)
      const itsOrders: readonly unknown[] = G.turnOrders[String(ours.id)] ?? [];
      const first = (itsOrders[0] ?? {}) as { action?: string; desc?: string };
      return `${String(first.action)} ${(first.desc ?? '').split(' ')[0] ?? ''}`;
    });
    // with it or next door, its host of two holds against the four companies the band reckons, each at the value of a
    // company it can't see (as three Green weighed as they are), not against three Elite
    expect(theOrders[0], 'its host stays, as the band says').toBe('undefined ');
    expect(theOrders[1], 'the same orders, Elite as Green').toBe(theOrders[0]);
  });

  test("Spring's feint weighs a rival host in sight beside its general's target by his band", () => {
    // its general (91.8 against the target) needs no feint against the four companies the band reckons beside it (32),
    // nor against three Green weighed as they are; three Elite (90) would draw a hero away to feint
    const theFeints = (['Green', 'Elite'] as const).map((q) => {
      const ours = { general: -1, hero: -1, target: -1, from: -1 };
      const { b, G } = aRivalHostInSight(q, {
        holder: 1,
        more: (b) => {
          const target = b.must(b.ring1[0], 'a province beside the middle');
          const from = b.must(
            b.ring1.find((p) => b.nbrs(target).includes(p)),
            'a province beside the target and the middle',
          );
          const feintOn = b.must(
            b.ring1.find((p) => p !== target && b.nbrs(from).includes(p) && !b.nbrs(target).includes(p)),
            'a province of the rival beside where the general stands and the rival host, not the target',
          );
          b.own(target, 1);
          b.own(from, 0);
          b.own(feintOn, 1);
          b.hero({ player: 0, at: target }); // its eyes on the target
          ours.general = b.hero({ player: 0, at: from, troops: 3, skills: { melee: 3, tactical: 4, march: 2 } }).id;
          ours.hero = b.hero({ player: 0, at: from }).id;
          ours.target = target.id;
          ours.from = from.id;
        },
      });
      const from = b.must(G.world.provinces[ours.from], 'where the general stands');
      let toward = -1;
      for (let i = 0; i < 6; i++)
        if (botTheNeighbourOnTheMap(theInputAComputerRealmPlansFrom(G, 0), from, i)?.id === ours.target) toward = i;
      Object.assign(G.turnOrders, {
        [String(ours.general)]: [botMoveOrder(toward, 'Attack'), null, null, null, null],
        [String(ours.hero)]: [null, null, null, null, null],
      });
      runBotPhaseOne(theInputsOfTheComputerRealms(G, new Set([0])), 'spring');
      return JSON.stringify(G.turnOrders).includes('Feint');
    });
    expect(theFeints[0], 'no feint').toBe(false);
    expect(theFeints[1], 'the same, Elite as Green').toBe(theFeints[0]);
  });

  // R-043: races, and a rival hero's own alignment, count only where the report shows them. Each case stages
  // its world once, before it, and weighs copies of it that differ only in the race or the record of heroes met (a new
  // world for each is too slow for CI's runner, #1020; and one world copied).
  describe("the races and a rival hero's own alignment, each weighed on copies of one staged world", () => {
    let theGarrisonedProvince: ReturnType<typeof aRivalHostInSight> | undefined;
    let theSpiedHost: ReturnType<typeof aRivalHostInSight> | undefined;
    let theGiantsHost: ReturnType<typeof aRivalHostInSight> | undefined;
    beforeAll(() => {
      // realm 1 holds the middle, a province realm 0 has visited, with a garrison of three Human companies
      theGarrisonedProvince = aRivalHostInSight('Green', {
        holder: 1,
        visited: true,
        more: (b) => {
          b.X.garrisonArmies = [0, 1, 2].map((k) => ({
            type: 'Men-at-Arms',
            quality: 'Average',
            race: 'Human',
            unitName: `Watch of the Ford ${String(k)}`,
          }));
        },
      });
      // the rival's host in a province realm 0's spies saw: his companies (Human) made out
      theSpiedHost = aRivalHostInSight('Average', { provinceSpied: true });
      // the rival, personally Druidic, his realm Neutral, leading Stone Giants in a province realm 0's spies saw
      // (R-304: an Evil leader has no waiver for Monsters; a Druidic leader's for Creatures stays)
      theGiantsHost = aRivalHostInSight('Average', {
        provinceSpied: true,
        more: (b) => {
          const rival = b.must(
            b.G.characters.find((c) => c.player === 1),
            'the rival',
          );
          rival['alignment'] = 'Druidic';
          rival.armies = rival.armies.map((a) => ({ ...a, type: 'Stone Giants' }));
        },
      });
    });
    /** A copy of a staged world, changed by `change` (handed the rival's id and the middle's) before the world is kept
     *  as the last turn ended. */
    const aCopyOf = (
      staged: ReturnType<typeof aRivalHostInSight> | undefined,
      change: (G: GameState, hisId: number, theMiddle: number) => void,
    ) => {
      if (!staged) throw new Error('could not stage the world');
      const G = aCopyMadeThroughJson(staged.G);
      change(G, staged.him.id, staged.X.id);
      upgradeGameState(G);
      keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
      const him = staged.b.must(
        G.characters.find((c) => c.id === staged.him.id),
        'the rival',
      );
      const X = staged.b.must(G.world.provinces[staged.X.id], 'the middle province');
      return { G, him, X };
    };

    test("a rival realm's race weighs nothing: its garrison in sight defends alike whatever race its realm is", () => {
      const theDefences = (['Human', 'Orcish', 'Elven', 'Dwarven'] as const).map((itsRace) => {
        const { G, X } = aCopyOf(theGarrisonedProvince, (world) => {
          const rival = world.players[1];
          if (rival) rival.race = itsRace;
        });
        return botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), X);
      });
      expect(theDefences[0], 'a defence').toBeGreaterThan(0);
      expect(theDefences, "alike, whatever its realm's race").toEqual(theDefences.map(() => theDefences[0]));
    });

    test("a rival hero's race counts only as its record of the heroes it has met names it", () => {
      /** His host's strength as realm 0 weighs it, he of `hisRace`: handed the companies its report shows (no race), or
       *  `handedHisCompanies`, his own as the world holds them (Human), as a caller may hand a host's companies. */
      const hisForce = (hisRace: string, itsRecordNamesHim: boolean, handedHisCompanies = false) => {
        const { G, him, X } = aCopyOf(theSpiedHost, (world, hisId, theMiddle) => {
          const rival = world.characters.find((c) => c.id === hisId);
          if (!rival) throw new Error('no rival');
          rival.race = hisRace;
          // his realm Pagan: a Neutral realm's Open ranks take the kin's place, which this case doesn't weigh
          const hisRealm = world.players[1];
          if (hisRealm) hisRealm.alignment = 'Pagan';
          const me = world.players[0];
          if (itsRecordNamesHim && me)
            me.seenCharIntel = {
              [String(rival.id)]: {
                id: rival.id,
                name: rival.name,
                isKing: false,
                race: hisRace,
                alignment: 'Neutral',
                player: 1,
                isWandering: false,
                lastSeenTurn: 11,
                lastLocId: theMiddle,
                lastLocName: world.world.provinces[theMiddle]?.name ?? '',
              },
            };
        });
        const theCompanies = handedHisCompanies
          ? him.armies
          : theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him);
        return botBattleForce(theInputAComputerRealmPlansFrom(G, 0), him, theCompanies, X.terrain, { viewerPi: 0 });
      };
      expect(hisForce('Orcish', false), 'never met: no race, a Human or an Orc alike').toBe(hisForce('Human', false));
      // his companies, made out by its spies, show no race in its report, so his own race finds no kin among them
      expect(hisForce('Orcish', true), 'met: an Orc or a Human alike, his companies of no race it knows').toBe(
        hisForce('Human', true),
      );
      // handed his Human companies: his race counts as its record of the heroes it has met names it, and only so
      expect(hisForce('Orcish', false, true), 'never met, his Human companies: an Orc or a Human alike').toBe(
        hisForce('Human', false, true),
      );
      expect(
        hisForce('Orcish', true, true),
        'met, his Human companies: an Orc leads them otherwise than a Human',
      ).not.toBe(hisForce('Human', true, true));
    });

    test("a rival hero's own alignment, met or not, changes nothing for a Druidic leader's giants (R-351, R-352)", () => {
      /** His host of Stone Giants (a Creature, which a Druidic leader doesn't lead with no Druid) in a province its
       *  spies saw, he Druidic, his realm Neutral, weighed by realm 0. */
      const hisForce = (itsRecordNamesHim: boolean) => {
        const { G, him, X } = aCopyOf(theGiantsHost, (world, hisId, theMiddle) => {
          const rival = world.characters.find((c) => c.id === hisId);
          if (!rival) throw new Error('no rival');
          const me = world.players[0];
          if (itsRecordNamesHim && me)
            me.seenCharIntel = {
              [String(rival.id)]: {
                id: rival.id,
                name: rival.name,
                isKing: false,
                race: 'Human',
                alignment: 'Druidic',
                player: 1,
                isWandering: false,
                lastSeenTurn: 11,
                lastLocId: theMiddle,
                lastLocName: world.world.provinces[theMiddle]?.name ?? '',
              },
            };
        });
        return botBattleForce(
          theInputAComputerRealmPlansFrom(G, 0),
          him,
          theCompaniesOfAHostAsTheRealmSeesThem(theInputAComputerRealmPlansFrom(G, 0), 0, him),
          X.terrain,
          { viewerPi: 0 },
        );
      };
      expect(hisForce(false), 'never met or met: his giants weighed alike, his own creed bringing nothing').toBe(
        hisForce(true),
      );
    });
  });

  test("a fleet weighs a sea's beasts by the race its map shows, as the last turn ended, not as they are now", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const [openThen, poorThen] = [b.must(b.ring1[0], 'a sea beside'), b.must(b.ring1[1], 'another sea beside')];
    for (const sea of [openThen, poorThen])
      Object.assign(sea, { terrain: 'sea', owner: null, tax: 1, neutralDefenders: [], garrisonArmies: [] });
    openThen['race'] = null; // open water
    poorThen['race'] = 'Primal:Whale'; // poor waters, a whale cohort's
    const fleet = b.hero({ player: 0, at: b.X, skills: { naval: 2, melee: 1, tactical: 1 } });
    fleet.armies = [0, 1].map((k) => ({
      type: 'Elven Galleys',
      quality: 'Average',
      race: 'Elven',
      unitName: `The Grey Wake ${String(k)}`,
    }));
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the beasts dealt the other way about
    b.must(G.world.provinces[openThen.id], 'the first sea').race = 'Primal:Whale';
    b.must(G.world.provinces[poorThen.id], 'the second sea').race = null;
    const c = b.must(
      G.characters.find((x) => x.id === fleet.id),
      'the fleet',
    );
    const weights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const strike = botSeaStrike(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      b.must(G.world.provinces[b.X.id], 'the middle'),
      1000,
      weights,
      3,
    );
    expect(strike?.N.id, 'the sea open as the last turn ended').toBe(openThen.id);
  });

  // R-210: a fleet or an airborne column crosses an unheld sea by the beasts its map shows, now or as last seen:
  // open water as unguarded, a sea showing beasts as guarded, whatever guards the sea holds now. Each board stands the
  // fleet or column on its own land, an unheld sea beside it, and beyond that sea a rich open sea it visited once and
  // can reach no other way; the sea between shows one thing on the map and holds the other.
  const aSeaBetweenAndARichSeaBeyond = (
    between: { showsBeasts: boolean; guarded: boolean },
    flyers: boolean,
    worldKept = true,
  ) => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const sea = b.must(b.ring1[0], 'a sea beside');
    const beyond = b.must(
      b.ring2.find((p) => b.nbrs(p).includes(sea)),
      'a province beyond the sea',
    );
    for (const p of [...b.ring1, ...b.ring2]) p.tax = 1;
    Object.assign(sea, {
      terrain: 'sea',
      race: between.showsBeasts ? 'Primal:Whale' : null,
      neutralDefenders: between.guarded
        ? [0, 1].map((k) => ({
            type: 'Whale Cohort',
            quality: 'Average',
            race: 'Primal',
            unitName: `Pod ${String(k)}`,
          }))
        : [],
    });
    Object.assign(beyond, { terrain: 'sea', race: null, tax: 6, visitedBy: [0] });
    const them = b.hero({ player: 0, at: b.X, skills: { naval: 2, melee: 1, tactical: 1 } });
    them.armies = [0, 1, 2].map((k) => ({
      type: flyers ? 'Eagle Riders' : 'Elven Galleys',
      quality: 'Average',
      race: 'Elven',
      unitName: `The Far Reach ${String(k)}`,
    }));
    const G: GameState = b.state();
    upgradeGameState(G);
    if (worldKept) keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const c = b.must(
      G.characters.find((x) => x.id === them.id),
      'the fleet or column',
    );
    const weights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const strike = (flyers ? botAirStrike : botSeaStrike)(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      b.must(G.world.provinces[b.X.id], 'the middle'),
      1000,
      weights,
      3,
    );
    return { target: strike?.N.id, beyond: beyond.id };
  };
  test('a fleet sails on through a sea its map shows as open water, though beasts hold it now (R-210)', () => {
    const { target, beyond } = aSeaBetweenAndARichSeaBeyond({ showsBeasts: false, guarded: true }, false);
    expect(target, 'the rich sea beyond, reached across the open water').toBe(beyond);
  });
  test('a fleet keeps out of a sea its map shows beasts in, though none hold it now (R-210)', () => {
    const { target, beyond } = aSeaBetweenAndARichSeaBeyond({ showsBeasts: true, guarded: false }, false);
    expect(target, 'not the rich sea beyond: the sea between shows beasts').not.toBe(beyond);
  });
  test('an airborne column flies on over a sea its map shows as open water, though beasts hold it now (R-210)', () => {
    const { target, beyond } = aSeaBetweenAndARichSeaBeyond({ showsBeasts: false, guarded: true }, true);
    expect(target, 'the rich sea beyond, reached over the open water').toBe(beyond);
  });
  test('an airborne column keeps off a sea its map shows beasts in, though none hold it now (R-210)', () => {
    const { target, beyond } = aSeaBetweenAndARichSeaBeyond({ showsBeasts: true, guarded: false }, true);
    expect(target, 'not the rich sea beyond: the sea between shows beasts').not.toBe(beyond);
  });

  test('where no turn kept the world, a fleet goes by the view its input makes on the spot, as where one did (R-210, F-5)', () => {
    const { target, beyond } = aSeaBetweenAndARichSeaBeyond({ showsBeasts: false, guarded: true }, false, false);
    expect(target, 'the rich sea beyond: its map shows the sea between as open water').toBe(beyond);
  });

  // R-210's other half: a sea out of sight now, judged by the beasts its map showed when the realm last saw it. The
  // fleet stands on its own land, an open sea beside it; two hexes out, the sea between, out of sight and remembered;
  // beyond it, a rich sea remembered too. The sea between holds now the opposite of what the realm remembers.
  const aRememberedSeaBetween = (rememberedBeasts: boolean) => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const near = b.must(b.ring1[0], 'a sea beside');
    const between = b.must(
      b.ring2.find((p) => b.nbrs(p).includes(near)),
      'a sea two hexes out',
    );
    const beyond = b.must(
      b.nbrs(between).find((p) => p !== b.X && !b.ring1.includes(p) && !b.ring2.includes(p) && p.owner !== 0),
      'a sea three hexes out',
    );
    const theOtherShoresOfTheSeaBetween = b.nbrs(between).filter((p) => p !== beyond && !b.ring1.includes(p));
    // the shores beyond the board's rings held by no realm and visited by none: the realm's home, held or visited
    // there, would put the sea between in its sight
    for (const p of theOtherShoresOfTheSeaBetween.filter((p) => !b.ring2.includes(p) && p !== b.X)) {
      b.own(p, null);
      Object.assign(p, { terrain: 'plain', neutralDefenders: [], garrisonArmies: [], visitedBy: [] });
    }
    for (const p of [...b.ring1, ...b.ring2, ...theOtherShoresOfTheSeaBetween]) p.tax = 1;
    for (const p of [near, between, beyond])
      Object.assign(p, {
        terrain: 'sea',
        owner: null,
        race: null,
        neutralDefenders: [],
        garrisonArmies: [],
        visitedBy: [],
      });
    Object.assign(between, {
      race: rememberedBeasts ? null : 'Primal:Whale',
      neutralDefenders: rememberedBeasts
        ? []
        : [0, 1].map((k) => ({
            type: 'Whale Cohort',
            quality: 'Average',
            race: 'Primal',
            unitName: `Pod ${String(k)}`,
          })),
    });
    beyond.tax = 20;
    const asLastSeen = (p: { id: number }, tax: number, race: string | null) => [
      String(p.id),
      { turn: 9, terrain: 'sea', owner: null, tax, armyTypes: [], ...(race ? { race } : {}) },
    ];
    b.must(b.G.players[0], 'realm 0')['_provMemory'] = Object.fromEntries([
      asLastSeen(between, 1, rememberedBeasts ? 'Primal:Whale' : null),
      asLastSeen(beyond, 20, null),
    ]);
    const fleet = b.hero({ player: 0, at: b.X, skills: { naval: 2, melee: 1, tactical: 1 } });
    fleet.armies = [0, 1, 2].map((k) => ({
      type: 'Elven Galleys',
      quality: 'Average',
      race: 'Elven',
      unitName: `The Far Reach ${String(k)}`,
    }));
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    const input = theInputAComputerRealmPlansFrom(G, 0);
    const c = b.must(
      G.characters.find((x) => x.id === fleet.id),
      'the fleet',
    );
    const weights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const strike = botSeaStrike(input, c, b.must(G.world.provinces[b.X.id], 'the middle'), 1000, weights, 3);
    return { target: strike?.N.id, beyond: beyond.id, seenNow: input.view().provinces[between.id]?.race };
  };
  test('a fleet sails on through a sea out of sight that its map last showed as open water, though beasts hold it now (R-210)', () => {
    const { target, beyond, seenNow } = aRememberedSeaBetween(false);
    expect(seenNow, 'the sea between is out of sight: its map shows it only as last seen').toBeUndefined();
    expect(target, 'the rich sea beyond, reached across the open water it remembers').toBe(beyond);
  });
  test('a fleet keeps out of a sea out of sight that its map last showed beasts in, though none hold it now (R-210)', () => {
    const { target, beyond, seenNow } = aRememberedSeaBetween(true);
    expect(seenNow, 'the sea between is out of sight: its map shows it only as last seen').toBeUndefined();
    expect(target, 'not the rich sea beyond: the sea between showed beasts when last seen').not.toBe(beyond);
  });

  // R-043: a strike by sea weighs its targets by their wealth as the realm's picture of them holds it
  test('a fleet makes for the open sea richer as its view gives the wealth, not as it stands (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    const [richThen, poorThen] = [b.must(b.ring1[0], 'a sea beside'), b.must(b.ring1[1], 'another sea beside')];
    for (const sea of [richThen, poorThen])
      Object.assign(sea, { terrain: 'sea', owner: null, race: null, neutralDefenders: [], garrisonArmies: [] });
    richThen.tax = 3;
    poorThen.tax = 1;
    const fleet = b.hero({ player: 0, at: b.X, skills: { naval: 2, melee: 1, tactical: 1 } });
    fleet.armies = [0, 1].map((k) => ({
      type: 'Elven Galleys',
      quality: 'Average',
      race: 'Elven',
      unitName: `The Salt Lantern ${String(k)}`,
    }));
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the wealth the other way about
    b.must(G.world.provinces[richThen.id], 'the first sea').tax = 1;
    b.must(G.world.provinces[poorThen.id], 'the second sea').tax = 3;
    const c = b.must(
      G.characters.find((x) => x.id === fleet.id),
      'the fleet',
    );
    const weights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const strike = botSeaStrike(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      b.must(G.world.provinces[b.X.id], 'the middle'),
      1000,
      weights,
      3,
    );
    expect(strike?.N.id, 'the sea richer as the last turn ended').toBe(richThen.id);
  });

  test('a fleet carrying an army lands on the coast richer as its view gives the wealth, not as it stands (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.ring1.forEach((p) => {
      b.own(p, 0);
    });
    const [richThen, poorThen] = [b.must(b.ring1[0], 'a coast beside'), b.must(b.ring1[1], 'another coast beside')];
    for (const coast of [richThen, poorThen]) {
      b.own(coast, null);
      Object.assign(coast, { terrain: 'plain', neutralDefenders: [], garrisonArmies: [], visitedBy: [] });
    }
    richThen.tax = 3;
    poorThen.tax = 1;
    const fleet = b.hero({ player: 0, at: b.X, troops: 4, skills: { naval: 2, melee: 1, tactical: 1 } });
    fleet.armies.push(
      ...[0, 1].map((k) => ({
        type: 'Elven Galleys',
        quality: 'Average',
        race: 'Elven',
        unitName: `The Salt Lantern ${String(k)}`,
      })),
    );
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the wealth the other way about
    b.must(G.world.provinces[richThen.id], 'the first coast').tax = 1;
    b.must(G.world.provinces[poorThen.id], 'the second coast').tax = 3;
    const c = b.must(
      G.characters.find((x) => x.id === fleet.id),
      'the fleet',
    );
    const weights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const strike = botSeaStrike(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      b.must(G.world.provinces[b.X.id], 'the middle'),
      1000,
      weights,
      3,
    );
    expect(strike?.N.id, 'the coast richer as the last turn ended').toBe(richThen.id);
  });

  test('an airborne column strikes the land richer as its view gives the wealth, not as it stands (B-17cb)', () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.own(b.X, 0);
    b.ring1.forEach((p) => {
      b.own(p, 0);
    });
    const [richThen, poorThen] = [b.must(b.ring1[0], 'a province beside'), b.must(b.ring1[1], 'another beside')];
    for (const land of [richThen, poorThen]) {
      b.own(land, null);
      Object.assign(land, { terrain: 'plain', neutralDefenders: [], garrisonArmies: [], visitedBy: [] });
    }
    richThen.tax = 3;
    poorThen.tax = 1;
    const column = b.hero({ player: 0, at: b.X, skills: { melee: 1, tactical: 1 } });
    column.armies = [0, 1, 2].map((k) => ({
      type: 'Eagle Riders',
      quality: 'Average',
      race: 'Elven',
      unitName: `The High Wind ${String(k)}`,
    }));
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the wealth the other way about
    b.must(G.world.provinces[richThen.id], 'the first province').tax = 1;
    b.must(G.world.provinces[poorThen.id], 'the second province').tax = 3;
    const c = b.must(
      G.characters.find((x) => x.id === column.id),
      'the column',
    );
    const weights = { kingAttackMargin: 1.2, heroAttackMargin: 1.2, taxScoreWeight: 2, rivalBias: 1 };
    const strike = botAirStrike(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      b.must(G.world.provinces[b.X.id], 'the middle'),
      1000,
      weights,
      3,
    );
    expect(strike?.N.id, 'the land richer as the last turn ended').toBe(richThen.id);
  });

  test("an admiral blockades the rival's sea richer as its view gives the wealth, not as it stands (B-17cb)", () => {
    const b = aBotBoard(SEED);
    b.G.turn = 12;
    b.G.relations = { '0-1': THE_STATES_TWO_REALMS_STAND_IN.atWar };
    b.must(b.G.players[0], 'realm 0')['_encountered'] = [1];
    b.own(b.X, 0);
    b.ring1.forEach((p) => {
      b.own(p, 0);
    });
    const [richThen, poorThen] = [b.must(b.ring1[0], 'a sea beside'), b.must(b.ring1[1], 'another sea beside')];
    for (const sea of [richThen, poorThen]) {
      Object.assign(sea, { terrain: 'sea', race: null, neutralDefenders: [], garrisonArmies: [], visitedBy: [] });
      b.own(sea, 1);
    }
    richThen.tax = 3;
    poorThen.tax = 1;
    const admiral = b.hero({ player: 0, at: b.X, skills: { naval: 7 } });
    admiral.armies = [0, 1].map((k) => ({
      type: 'Elven Galleys',
      quality: 'Average',
      race: 'Elven',
      unitName: `The Long Watch ${String(k)}`,
    }));
    admiral['_botRole'] = 'admiral';
    const G: GameState = b.state();
    upgradeGameState(G);
    keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
    // after the last turn ended: the wealth the other way about
    b.must(G.world.provinces[richThen.id], 'the first sea').tax = 1;
    b.must(G.world.provinces[poorThen.id], 'the second sea').tax = 3;
    const c = b.must(
      G.characters.find((x) => x.id === admiral.id),
      'the admiral',
    );
    const order = botMasteryPre(
      theInputAComputerRealmPlansFrom(G, 0),
      c,
      b.must(G.world.provinces[b.X.id], 'the middle'),
      {},
    );
    expect(order?.target, 'the sea richer as the last turn ended').toBe(String(richThen.id));
  });
});
