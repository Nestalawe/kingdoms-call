// A computer realm reckons the guard of Creature and Monster land, and of a sea of beasts, by the beast its map shows
// (R-584, the maintainer's answer of 31 December 2026: a player knows such land starts with defenders garrisoned in
// it, and a computer realm should too). Its map shows the land's beast (its race) and the one unit it raises, and the
// rules make its defenders of that unit (R-521). So where it can't see the defenders (R-043), it prices each as a
// company of that beast defending on that land, not as an average unit of 6: as many as its report counts where a hero
// of its own has been, else the middle of the band the land's wealth deals. A people's land stays at the average unit.
// Level 1 (unit): the reckoning called directly on the middle of a bot world
// (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: it reads the realm's view of the land (its
// race, its unit, its wealth and the count its report gives).
import { describe, expect, test } from 'vitest';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { botScanTargets } from '../../src/engine/bots/specialists.ts';
import { BOT_DEF_BONUS, botBattleForce, botTargetDefence, botTuning } from '../../src/engine/bots/intel.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { keepTheWorldTheComputerRealmsPlanFrom } from '../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION } from '../../src/engine/bots/the-weights-of-the-bots-first-version-what-a-unit-of-each-kind-of-result-is-worth.ts';
import { theMiddleOfTheGarrisonBand } from '../../src/engine/rules-on-plain-values/the-garrison-band-a-neutral-provinces-tax-deals-its-defenders-in.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { upgradeGameState } from '../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;
const THE_AVERAGE_UNIT = THE_WEIGHTS_OF_THE_BOTS_FIRST_VERSION.battleStrength.theStrengthOfAUnitTheBotsCantSee;
const THE_TAX = 5;
const aCompanyOf = (type: string, race: string, n: number) => ({
  type,
  quality: 'Average',
  race,
  unitName: `${type} ${String(n)}`,
});

/** Realm 0 (Neutral, Human, its king a Brave general of no skill a battle counts) holds the middle province and all the
 *  ring about it but one: the land beside it, of no realm and no chieftain, held by three companies of its own
 *  defenders. Its king stands in the middle with `troops` companies of Swordsmen. `visited`: a hero of its own has
 *  been to the land (its report counts the defenders); else it sees the land from its border alone. */
function theBoard(opts: { race: string; unit: string; visited: boolean; troops?: number; terrain?: string }) {
  const b = aBotBoard(SEED);
  b.G.turn = 10;
  b.G.relations = {};
  b.own(b.X, 0);
  const target = b.must(b.ring1[0], 'neighbour');
  b.ring1.forEach((p) => {
    if (p !== target) b.own(p, 0);
  });
  b.G.characters
    .filter((c) => c.location === target.id)
    .forEach((c) => {
      Object.assign(c, { alive: false, _isNeutralGuard: false });
    });
  b.own(target, null);
  Object.assign(target, {
    terrain: opts.terrain ?? 'plain',
    tax: THE_TAX,
    race: opts.race,
    armyTypes: [opts.unit],
    characters: [],
    garrisonArmies: [],
    neutralDefenders: [1, 2, 3].map((n) => aCompanyOf(opts.unit, opts.race, n)),
    npcArmies: 3,
    _leaderlessDefenders: true,
    exploredBy: { 0: 100 },
    visitedBy: opts.visited ? [0] : [],
  });
  Object.assign(b.must(b.G.players[0], 'realm 0'), {
    alignment: 'Neutral',
    race: 'Human',
    homeProvinceId: b.X.id,
    _encountered: [],
  });
  const king = b.hero({ player: 0, at: b.X, troops: opts.troops ?? 4 });
  Object.assign(king, {
    isKing: true,
    temper: 'Brave',
    skills: {},
    armies: Array.from({ length: opts.troops ?? 4 }, (_, n) => aCompanyOf('Swordsmen', 'Human', n)),
  });
  const G = b.state();
  upgradeGameState(G);
  keepTheWorldTheComputerRealmsPlanFrom(G, playerView);
  const input = theInputAComputerRealmPlansFrom(G, 0);
  const c = b.must(
    G.characters.find((x) => x.id === king.id),
    'the king',
  );
  return {
    input,
    c,
    P: b.must(G.world.provinces[b.X.id], 'middle province'),
    target: b.must(G.world.provinces[target.id], 'the target'),
  };
}
const HYDRAS = { race: 'Primal:Hydra', unit: 'Dread Hydras' };
const MEN = { race: 'Human', unit: 'Swordsmen' };
const THUNDERBIRDS = { race: 'Primal:Thunderbird', unit: 'Thunderbirds' };
const WHALES = { race: 'Primal:Whale', unit: 'Whale Cohort', terrain: 'sea' };

describe("the guard of land no realm holds, where a computer realm can't see its defenders", () => {
  test('Monster land it has visited: as many of its beast as its report counts, defending on that land', () => {
    const { input, target } = theBoard({ ...HYDRAS, visited: true });
    const oneHydra = botBattleForce(input, null, [{ type: 'Dread Hydras', quality: 'Average' }], 'plain', {
      defending: true,
    });
    expect(oneHydra, 'a company of Hydras is far stronger than an average unit').toBeGreaterThan(THE_AVERAGE_UNIT * 2);
    expect(botTargetDefence(input, target)).toBeCloseTo(3 * oneHydra * BOT_DEF_BONUS, 6);
  });

  test("Monster land seen from its border alone: the middle of its wealth's band, of its beast", () => {
    const { input, target } = theBoard({ ...HYDRAS, visited: false });
    const oneHydra = botBattleForce(input, null, [{ type: 'Dread Hydras', quality: 'Average' }], 'plain', {
      defending: true,
    });
    expect(botTargetDefence(input, target)).toBeCloseTo(
      theMiddleOfTheGarrisonBand(THE_TAX) * oneHydra * BOT_DEF_BONUS,
      6,
    );
  });

  test.each([
    { name: 'Creature land', land: THUNDERBIRDS, ground: 'plain' },
    { name: 'a sea of beasts', land: WHALES, ground: 'sea' },
  ])('$name it has visited: as many of its beast as its report counts, defending there', ({ land, ground }) => {
    const { input, target } = theBoard({ ...land, visited: true });
    const oneBeast = botBattleForce(input, null, [{ type: land.unit, quality: 'Average' }], ground, {
      defending: true,
    });
    expect(oneBeast, 'the beast is not weighed as the average unit').not.toBeCloseTo(THE_AVERAGE_UNIT, 6);
    expect(botTargetDefence(input, target)).toBeCloseTo(3 * oneBeast * BOT_DEF_BONUS, 6);
  });

  test("a people's land stays at the average unit, visited or not", () => {
    const visited = theBoard({ ...MEN, visited: true });
    expect(botTargetDefence(visited.input, visited.target)).toBeCloseTo(3 * THE_AVERAGE_UNIT * BOT_DEF_BONUS, 6);
    const fromTheBorder = theBoard({ ...MEN, visited: false });
    expect(botTargetDefence(fromTheBorder.input, fromTheBorder.target)).toBeCloseTo(
      theMiddleOfTheGarrisonBand(THE_TAX) * THE_AVERAGE_UNIT * BOT_DEF_BONUS,
      6,
    );
  });

  test('a king with four companies of Swordsmen marches on three of men, and not on three of Hydras', () => {
    const doesHeAttack = (land: { race: string; unit: string }): boolean => {
      const { input, c, P, target } = theBoard({ ...land, visited: true });
      const r = botScanTargets(
        input,
        c,
        P,
        botBattleForce(input, c, null, 'plain', undefined),
        botTuning(input, 0),
        new Set([P.id]),
      );
      return r.best?.N.id === target.id;
    };
    expect(doesHeAttack(MEN), 'the land of men').toBe(true);
    expect(doesHeAttack(HYDRAS), 'the land of Hydras').toBe(false);
  });
});
