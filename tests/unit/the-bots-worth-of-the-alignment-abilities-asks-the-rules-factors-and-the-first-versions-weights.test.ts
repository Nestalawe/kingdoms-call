// The bots' worth of the alignment abilities asks the rules' factors and the first version's weights (plan P1-19bb8,
// the bots' worth hook's third kind): a host's fervour in the bots' estimates (botFervourMult: no skeletal fervour since
// B-09g, whose dead fear nothing lifts each skeletal company a commander leads, botBattleForce; savage fury's, B-09f, ×1.5 attacking and ×1.25
// defending its own province, multiplied, a garrison too; and
// Shield of the Realm's under the rule's condition, as both battles give it, to a realm defending its own province, its
// garrison too: botTargetDefence and botBattleForce, and the Spring pass's choice to fall back, runBotPhaseOne, on a
// bot world; and, B-09c2 item 11, the ×1.25 of a host defending its ally's province, botBattleForce; and, item 13, the ×1.25 of a Good realm's host against the realm that declared war on it, botBattleForce, never counting a declaration its view can't show, the other's in a war both declared in one turn, playerView), a recruit's worth (botRecruitableTypes' effOf: the savage fury a unit adds to its commander's host, once
// a host, as the battles count it), the court's size (botHeroCap: one hero more for the realm whose dearest wanderer
// asks the least, a Neutral realm), the scholars wanted (botSpecialistRoles: the same for every creed since B-09k, when
// the Neutral scholars went) and the Sage level a scholar researches from (botScholarOrders, botRoleWork and
// botRoleReady: 2 for every creed since B-09k). By creed, and for a realm of none (its alignment empty), which the court and the
// scholars read as it is, not as Neutral. No matrix game shows which creed reads which factor or weight: the balance
// games hold the bots' plans only as a whole.
//
// Level 1 (unit): the bots' functions called directly with small synthetic states, and Shield of the Realm's on the
// middle of a bot world (tests/lib/the-middle-of-a-bot-world-on-the-engines-modules.ts). Not lower: a static test can't
// run them, and the factors, the levels and the hero's choice are what they hand on.
import { describe, expect, test } from 'vitest';
import { BOT_DEF_BONUS, botBattleForce, botFervourMult, botTargetDefence } from '../../src/engine/bots/intel.ts';
import { aBotBoard } from '../lib/the-middle-of-a-bot-world-on-the-engines-modules.ts';
import { runBotPhaseOne } from '../../src/engine/bots/phase-one.ts';
import { botHeroCap, botRecruitableTypes } from '../../src/engine/bots/strategy.ts';
import { botRoleReady, botRoleWork, botScholarOrders, botSpecialistRoles } from '../../src/engine/bots/specialists.ts';
import type { Character, GameState } from '../../src/schemas/saved-game-state.ts';
import { theInputsOfTheComputerRealms } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { playerView } from '../../src/engine/sight/what-each-realm-may-see-of-the-world.ts';
import { theInputAComputerRealmPlansFrom } from '../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const SEED = Number(process.env['KC_SEED']) >>> 0 || 1;

/** The seven creeds, in the ladder's order, and a realm of none's empty alignment. */
const CREEDS = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead', ''] as const;

/** A Human realm of the alignment given, with 10g, one plains province (Ashford) and one sea province, and its
 *  heroes. */
function aRealm(alignment: string, heroes: readonly object[] = []): GameState {
  // `as`: a world made of the few fields the bots' functions here read, as each reads them
  return {
    turn: 5,
    players: [{ alignment, race: 'Human', gold: 10 }],
    characters: heroes,
    world: {
      cols: 3,
      rows: 1,
      provinces: [
        { id: 0, row: 0, col: 0, owner: 0, terrain: 'plains', name: 'Ashford', race: 'Human', tax: 5 },
        { id: 1, row: 0, col: 1, owner: 0, terrain: 'sea', name: 'The Narrows' },
      ],
    },
  } as unknown as GameState;
}

/** What each creed answers, one line a creed (a realm of none's as "none"). */
const byCreed = (answer: (alignment: string) => string) =>
  CREEDS.map((creed) => `${creed || 'none'}: ${answer(creed)}`).join('; ');

describe("botFervourMult: the rules' factors, with the bot's own conditions", () => {
  /** A Monster (Cave Trolls) and a skeletal company. */
  const aMonsterAndTheDead = [{ type: 'Cave Trolls' }, { type: 'Shieldwall Levies', _isSkeletal: true }];
  /** A host's fervour under a commander of realm 0 (none: a commander of no realm), by the creed given, defending
   *  realm 0's own province or not. */
  const theFervour = (
    alignment: string,
    commander: { readonly player: number | null; readonly isKing: boolean },
    host: readonly (object | null)[],
    onItsOwnProvince: boolean,
  ) =>
    botFervourMult(
      theInputAComputerRealmPlansFrom(aRealm(alignment), 0),
      commander,
      host as Parameters<typeof botFervourMult>[2],
      onItsOwnProvince,
      0,
    );
  test("a king defending his realm's province with a Monster and the dead; a hero attacking with them; a hero defending his realm's province with levies; a host with a gap; realm 0's garrison of no commander on its own province", () => {
    const theFactors = byCreed((creed) =>
      [
        theFervour(creed, { player: 0, isKing: true }, aMonsterAndTheDead, true),
        theFervour(creed, { player: 0, isKing: false }, aMonsterAndTheDead, false),
        theFervour(creed, { player: 0, isKing: false }, [{ type: 'Shieldwall Levies' }], true),
        theFervour(creed, { player: 0, isKing: false }, [null, { type: 'Cave Trolls' }], false),
        theFervour(creed, { player: null, isKing: false }, aMonsterAndTheDead, true),
      ].join(' '),
    );
    expect(theFactors).toBe(
      'Divine: 1 1 1 1 1; Good: 1.5 1 1.5 1 1.5; Druidic: 1 1 1 1 1; Neutral: 1 1 1 1 1; Pagan: 1 1 1 1 1; ' +
        'Evil: 1.25 1.5 1 1.5 1.25; Undead: 1 1 1 1 1; none: 1 1 1 1 1',
    );
  });
});

describe("Shield of the Realm in the bots' estimates: as both battles count it, on a province the defending realm owns, garrisons too", () => {
  /** Realm 1, Human and of the alignment given: a garrison of two companies holds Ashwick (realm 1's, where realm 0's king
   *  stands, so in his sight); a host of realm 1's stands in realm 2's province beside
   *  it, and another in Fenmoor, realm 1's too. Returns, as realm 0 weighs them, each defence as the share of the same companies attacking: the
   *  garrison's (botTargetDefence of Ashwick, past the defender's edge), the host's on the other realm's province, the
   *  host's on its own. */
  const theShareADefenceAdds = (alignment: string) => {
    const b = aBotBoard(SEED);
    b.own(b.X, 0);
    const ashwick = b.must(b.ring1[0], 'neighbour');
    const anotherRealms = b.must(
      b.ring1.find((p) => p !== ashwick && b.nbrs(ashwick).includes(p)),
      'province beside both',
    );
    const fenmoor = b.must(b.ring2[0], 'a province farther out');
    b.own(ashwick, 1);
    b.own(fenmoor, 1);
    b.own(anotherRealms, 2);
    b.hero({ player: 0, at: ashwick, king: true });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment, race: 'Human' });
    const theGarrison = [
      { type: 'Men-at-Arms', quality: 'Regular', race: 'Human', unitName: 'Watch of the Gate' },
      { type: 'Men-at-Arms', quality: 'Regular', race: 'Human', unitName: 'Watch of the Wall' },
    ];
    ashwick.garrisonArmies = theGarrison;
    const onAnotherRealmsGround = b.hero({ player: 1, at: anotherRealms, troops: 3 });
    const onItsOwnGround = b.hero({ player: 1, at: fenmoor, troops: 3 });
    const G = b.state();
    const attacking = (c: typeof onItsOwnGround | null) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), c, c ? null : theGarrison, 'plain', {
        defending: false,
        viewerPi: 0,
        ownerPi: 1,
      });
    const aHostDefending = (c: typeof onItsOwnGround, theOwner: number) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), c, null, 'plain', {
        defending: true,
        viewerPi: 0,
        theOwnerOfTheProvinceItDefends: theOwner,
      });
    return [
      botTargetDefence(theInputAComputerRealmPlansFrom(G, 0), b.must(G.world.provinces[ashwick.id], 'Ashwick')) /
        (attacking(null) * BOT_DEF_BONUS),
      aHostDefending(onAnotherRealmsGround, 2) / attacking(onAnotherRealmsGround),
      aHostDefending(onItsOwnGround, 1) / attacking(onItsOwnGround),
    ]
      .map((f) => f.toFixed(2))
      .join(' ');
  };
  test("a Good realm's garrison of its own province, its host on another realm's province, its host on its own", () => {
    expect(theShareADefenceAdds('Good')).toBe('1.50 1.00 1.50');
    expect(theShareADefenceAdds('Divine')).toBe('1.00 1.00 1.00');
  });
});

describe("the dead fear nothing in the bots' estimates (B-09g, R-325): a skeletal company its commander leads", () => {
  /** Realm 0 of the creed given: its hero's host of one company, skeletal over living, as realm 0 weighs it. */
  const theShareTheDeadAdd = (alignment: string) => {
    const b = aBotBoard(SEED);
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment, race: 'Human' });
    const host = b.hero({ player: 0, at: b.must(b.ring1[0], 'neighbour'), troops: 1 });
    const G = b.state();
    const weighed = (isItSkeletal: boolean) =>
      botBattleForce(
        theInputAComputerRealmPlansFrom(G, 0),
        { ...host, armies: host.armies.map((a) => ({ ...a, _isSkeletal: isItSkeletal })) },
        null,
        'plain',
        { viewerPi: 0 },
      );
    return (weighed(true) / weighed(false)).toFixed(2);
  };
  test("an Undead realm's skeletal company counts the rule's ×1.5; an Evil realm's, nothing", () => {
    expect({ undead: theShareTheDeadAdd('Undead'), evil: theShareTheDeadAdd('Evil') }).toEqual({
      undead: '1.50',
      evil: '1.00',
    });
  });
});

describe("the ally's ground in the bots' estimates (B-09c2 item 11): a host defending its ally's province", () => {
  /** Realm 0 of the creed given, allied with realm 2 (Neutral); realm 0's host stands in a province of realm 2's. Returns
   *  its strength defending there over its strength attacking, as realm 0 weighs it. */
  const theShareTheAllysGroundAdds = (alignment: string) => {
    const b = aBotBoard(SEED);
    const theAllys = b.must(b.ring1[0], 'neighbour');
    b.own(theAllys, 2);
    b.G.relations = { ...b.G.relations, '0-2': 'allied' };
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment, race: 'Human' });
    Object.assign(b.must(b.G.players[2], 'realm 2'), { alignment: 'Neutral', race: 'Human' });
    const host = b.hero({ player: 0, at: theAllys, troops: 3 });
    const G = b.state();
    const weighed = (defending: boolean) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), host, null, 'plain', {
        defending,
        viewerPi: 0,
        theOwnerOfTheProvinceItDefends: 2,
      });
    return (weighed(true) / weighed(false)).toFixed(2);
  };
  test("a Good realm's host defending its ally's province counts the rule's ×1.25; a Divine realm's, nothing", () => {
    expect({ good: theShareTheAllysGroundAdds('Good'), divine: theShareTheAllysGroundAdds('Divine') }).toEqual({
      good: '1.25',
      divine: '1.00',
    });
  });
});

describe("a just war in the bots' estimates (B-09c2 item 13, R-279): a host against the realm that declared war", () => {
  /** Realm 0 of the creed given, at war with realm 1 (Neutral), which realm 0 has met, the war declared by `by`;
   *  realm 0's host fighting realm 1 over its strength against a realm not named, as realm 0 weighs it. */
  const theShareTheJustWarAdds = (alignment: string, by: number[]) => {
    const b = aBotBoard(SEED);
    b.G.relations = { ...b.G.relations, '0-1': 'enemy' };
    Object.assign(b.G, { theRealmsThatDeclaredEachWar: { '0-1': { by, inTheTurn: 1 } } });
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment, race: 'Human', _encountered: [1, 2] });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: 'Neutral', race: 'Human', _encountered: [0, 2] });
    const host = b.hero({ player: 0, at: b.must(b.ring1[0], 'neighbour'), troops: 3 });
    const G = b.state();
    const weighed = (theRealmItFights: number | undefined) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), host, null, 'plain', { viewerPi: 0, theRealmItFights });
    return (weighed(1) / weighed(undefined)).toFixed(2);
  };
  test("a Good realm's host against the realm that declared war on it counts the rule's ×1.25; not a war it declared, nor a Divine realm's", () => {
    expect({
      good: theShareTheJustWarAdds('Good', [1]),
      itsOwnDeclaration: theShareTheJustWarAdds('Good', [0]),
      divine: theShareTheJustWarAdds('Divine', [1]),
    }).toEqual({ good: '1.25', itsOwnDeclaration: '1.00', divine: '1.00' });
  });
  test('a war both realms declared in one turn: its view names only itself, so it counts no just war it cannot know of', () => {
    // nothing tells a realm that declared a war whether the other declared it too (the war's line names no declarer)
    const b = aBotBoard(SEED);
    b.G.relations = { ...b.G.relations, '0-1': 'enemy' };
    Object.assign(b.G, { theRealmsThatDeclaredEachWar: { '0-1': { by: [0, 1], inTheTurn: 1 } } });
    Object.assign(b.must(b.G.players[0], 'realm 0'), { _encountered: [1, 2] });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { _encountered: [0, 2] });
    const G = b.state();
    expect({
      realm0Reads: playerView(G, 0).realms[1]?.theRealmsThatDeclaredItsWar,
      realm1Reads: playerView(G, 1).realms[0]?.theRealmsThatDeclaredItsWar,
      theJustWarRealm0Counts: theShareTheJustWarAdds('Good', [0, 1]),
    }).toEqual({ realm0Reads: [0], realm1Reads: [1], theJustWarRealm0Counts: '1.00' });
  });
});

describe("Shield of the Realm in the bots' Spring pass: a Good bot's garrison on its own province counts it when its hero weighs falling back", () => {
  /** Realm 0, Human and of the alignment given, holds the middle province (tax 1, not its home), its home farther out
   *  and a province beside it to fall back to; its hero stands in the middle province with one company of Men-at-Arms
   *  beside a garrison of four. Realm 1's host of twenty-six companies (at war) stands next door, in a province of realm
   *  0's that its spies saw last turn (so in its sight), his companies known by kind and quality from its spies' record
   *  of him (B-17bv; on its own land alone it would count them as companies it can't make out, B-17bu, and what only
   *  the last turn's report lines show counts as unseen, R-043). Weighed without Shield of
   *  the Realm, the hero and the garrison stand at 0.49 of the host, below the 0.5 at which a host no flood pins flees;
   *  with it (its ×1.5 on the garrison), at about 0.69. Returns the hero's first order after the Spring pass (runBotPhaseOne, muster). */
  const theHerosFirstOrder = (alignment: string) => {
    const b = aBotBoard(SEED);
    b.G.turn = 10;
    const me = b.must(b.G.players[0], 'realm 0');
    Object.assign(me, { alignment, race: 'Human', gold: 0 });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { race: 'Human' });
    const home = b.must(b.ring2[0], 'home');
    const refuge = b.must(b.ring1[3], 'refuge');
    me['homeProvinceId'] = home.id;
    b.own(home, 0);
    b.own(b.X, 0);
    b.own(refuge, 0);
    b.X.tax = 1;
    b.X.garrisonArmies = Array.from({ length: 4 }, (_, k) => ({
      type: 'Men-at-Arms',
      quality: 'Regular',
      race: 'Human',
      unitName: `Watch of the Ford ${String(k + 1)}`,
    }));
    const hero = b.hero({ player: 0, at: b.X, troops: 1 });
    const next = b.must(b.ring1[0], 'neighbour');
    b.own(next, 0);
    const rival = b.hero({ player: 1, at: next, troops: 26 });
    // its spies' record of him, which its view carries: his companies by kind and quality (B-17bv), as they saw him
    me['_spiedHeroSkills'] = {
      [String(rival.id)]: {
        name: rival.name,
        isKing: rival.isKing,
        alignment: rival['alignment'],
        race: rival['race'],
        kingdom: null,
        skills: { ...rival.skills },
        armies: rival.armies.map(({ type, quality, unitName }) => ({ type, quality, unitName })),
        turn: b.G.turn - 1,
      },
    };
    me['_spiedProvincesLastTurn'] = [next.id];
    // and as the world the last turn ended with holds it, which its view (made on the spot here, F-5) reads
    me['_spiedProvincesThisTurn'] = [next.id];
    b.G.turnOrders[String(hero.id)] = [null, null, null, null, null];
    runBotPhaseOne(theInputsOfTheComputerRealms(b.state(), new Set([0])), 'muster');
    const first: unknown = (b.G.turnOrders[String(hero.id)] ?? [])[0];
    return first != null && typeof first === 'object' && 'action' in first ? String(first.action) : 'none';
  };
  test("a Good realm's hero holds; a Neutral realm's falls back", () => {
    expect(theHerosFirstOrder('Good')).toBe('none');
    expect(theHerosFirstOrder('Neutral')).toBe('move');
  });
  /** Realm 0's hero (Neutral, four companies) shares its middle province (not its home) with realm 1's host of five
   *  companies (at war), realm 1 of the alignment given. Weighed as the battle fights it (no Shield of the Realm on
   *  another realm's ground) the hero stands at 0.8 of the host, above the 0.75 below which a host in contact falls
   *  back; with Shield of the Realm's ×1.5, about 0.53. Returns the hero's first order after the Spring pass. */
  const theHerosFirstOrderBesideAnEnemyHost = (alignment: string) => {
    const b = aBotBoard(SEED);
    b.G.turn = 10;
    const me = b.must(b.G.players[0], 'realm 0');
    Object.assign(me, { alignment: 'Neutral', race: 'Human', gold: 0 });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment, race: 'Human' });
    const home = b.must(b.ring2[0], 'home');
    me['homeProvinceId'] = home.id;
    b.own(home, 0);
    b.own(b.X, 0);
    b.own(b.must(b.ring1[3], 'refuge'), 0);
    b.X.tax = 1;
    const hero = b.hero({ player: 0, at: b.X, troops: 4 });
    b.hero({ player: 1, at: b.X, troops: 5 });
    b.G.turnOrders[String(hero.id)] = [null, null, null, null, null];
    runBotPhaseOne(theInputsOfTheComputerRealms(b.state(), new Set([0])), 'muster');
    const first: unknown = (b.G.turnOrders[String(hero.id)] ?? [])[0];
    return first != null && typeof first === 'object' && 'action' in first ? String(first.action) : 'none';
  };
  test("a Good realm's host in the bot's province is weighed without Shield of the Realm: the bot's hero holds, as against a Neutral one", () => {
    expect(theHerosFirstOrderBesideAnEnemyHost('Good')).toBe('none');
    expect(theHerosFirstOrderBesideAnEnemyHost('Neutral')).toBe('none');
  });
});

describe("botRecruitableTypes' effOf: savage fury once a host, as the battles count it", () => {
  /** How a Druid-5 Human commander of realm 0, leading the companies given, ranks a province's Crimson Rocs (15),
   *  Stone Giants (13) and Cave Trolls (11, a Monster), by the creed given. */
  const theRanks = (host: readonly object[]) =>
    byCreed((creed) => {
      const aProvince = { id: 2, race: 'Human', armyTypes: ['Cave Trolls', 'Stone Giants', 'Crimson Rocs'] };
      const aCommander = { player: 0, race: 'Human', skills: { druid: 5 }, armies: host };
      return botRecruitableTypes(
        aProvince as Parameters<typeof botRecruitableTypes>[0],
        theInputAComputerRealmPlansFrom(aRealm(creed), 0),
        aCommander as unknown as Character,
      ).join(', ');
    });
  const theOthers = 'Crimson Rocs, Stone Giants, Cave Trolls';
  test('a commander leading no Monster: an Evil one puts the Trolls (their fury lifts them ×1.5 attacking, B-09f) above the Rocs and the Giants', () => {
    expect(theRanks([])).toBe(
      `Divine: ${theOthers}; Good: ${theOthers}; Druidic: ${theOthers}; Neutral: ${theOthers}; Pagan: ${theOthers}; ` +
        `Evil: Cave Trolls, Crimson Rocs, Stone Giants; Undead: ${theOthers}; none: ${theOthers}`,
    );
  });
  test('a commander already leading Cave Trolls: his host fights in savage fury already, so more Trolls add none, and an Evil one ranks as the others do', () => {
    expect(theRanks([{ type: 'Cave Trolls', quality: 'Regular', race: 'Human' }])).toBe(
      CREEDS.map((creed) => `${creed || 'none'}: ${theOthers}`).join('; '),
    );
  });
});

describe('botHeroCap: one hero more for the realm whose dearest wanderer asks the least', () => {
  test('a realm of one land province and 10g wants 5 heroes; a Neutral realm 6; a realm of none 5', () => {
    expect(byCreed((creed) => String(botHeroCap(theInputAComputerRealmPlansFrom(aRealm(creed), 0))))).toBe(
      'Divine: 5; Good: 5; Druidic: 5; Neutral: 6; Pagan: 5; Evil: 5; Undead: 5; none: 5',
    );
  });
});

describe('the scholars: as many for every creed, and the Sage level they research from (B-09k: the Neutral scholars went)', () => {
  /** A hero of realm 0 in Ashford, of the Sage level given (no king in the realm). */
  const aScholar = (sage: number) => ({
    id: 3,
    player: 0,
    alive: true,
    name: 'Wren',
    location: 0,
    skills: { sage },
    items: [],
    armies: [],
  });
  test('a Neutral realm wants no scholar more than any other, nor a realm of none', () => {
    const aDivineRealms = botSpecialistRoles(theInputAComputerRealmPlansFrom(aRealm('Divine'), 0)).want['scholar'] ?? 0;
    expect(
      byCreed((creed) =>
        String(
          (botSpecialistRoles(theInputAComputerRealmPlansFrom(aRealm(creed), 0)).want['scholar'] ?? 0) - aDivineRealms,
        ),
      ),
    ).toBe('Divine: 0; Good: 0; Druidic: 0; Neutral: 0; Pagan: 0; Evil: 0; Undead: 0; none: 0');
  });
  test("every realm's scholar trains until his Sage counts 2, then is ready, researches and has work: a Neutral realm's Sage 1 counts 2 (B-09k)", () => {
    const theScholars = byCreed((creed) =>
      [1, 2]
        .map((sage) => {
          const hero = aScholar(sage);
          const G = aRealm(creed, [hero]);
          const asAHero = hero as unknown as Character;
          const orders = botScholarOrders(theInputAComputerRealmPlansFrom(G, 0), asAHero, []).map((o) => o?.action);
          const work = botRoleWork(theInputAComputerRealmPlansFrom(G, 0), asAHero, [], 'scholar', null);
          return `Sage ${String(sage)} ${botRoleReady(theInputAComputerRealmPlansFrom(G, 0), hero, 'scholar') ? 'ready' : 'not ready'} ${orders[0] ?? 'none'} ${work ? 'works' : 'no work'}`;
        })
        .join(', '),
    );
    const theOthers = 'Sage 1 not ready practice no work, Sage 2 ready research works';
    expect(theScholars).toBe(
      `Divine: ${theOthers}; Good: ${theOthers}; Druidic: ${theOthers}; ` +
        'Neutral: Sage 1 ready research works, Sage 2 ready research works; ' +
        `Pagan: ${theOthers}; Evil: ${theOthers}; Undead: ${theOthers}; ` +
        // a realm of none reads as Neutral
        'none: Sage 1 ready research works, Sage 2 ready research works',
    );
  });
});

describe("Smite the Unholy, a crusade and Holy defence in the bots' estimates (B-09d: R-284, R-285, R-290)", () => {
  /** Realm 0 of the creed given, at war with realm 1 of the foe's creed; realm 0's host fighting realm 1 over its
   *  strength against a realm not named, as realm 0 weighs it. With `crusade`, realm 0 crusades against realm 1. */
  // One board for every case (making a board is the slow part): each case sets the two realms' creeds, the war and
  // the crusade afresh, and plans from the state as it then stands.
  type ABoard = ReturnType<typeof aBotBoard>;
  let theBoard: { b: ABoard; host: ReturnType<ABoard['hero']> } | undefined;
  const theShareSmitingAdds = (alignment: string, theFoesCreed: string, opts: { crusade?: boolean; war?: boolean }) => {
    if (!theBoard) {
      const made = aBotBoard(SEED);
      theBoard = { b: made, host: made.hero({ player: 0, at: made.must(made.ring1[0], 'neighbour'), troops: 3 }) };
    }
    const { b, host } = theBoard;
    b.G.relations = { ...b.G.relations, '0-1': opts.war === false ? 'neutral' : 'enemy' };
    Object.assign(b.must(b.G.players[0], 'realm 0'), {
      alignment,
      race: 'Human',
      _encountered: [1, 2],
      crusades: opts.crusade ? [{ against: 1, since: 1 }] : [],
    });
    Object.assign(b.must(b.G.players[1], 'realm 1'), { alignment: theFoesCreed, race: 'Human', _encountered: [0, 2] });
    const G = b.state();
    const weighed = (theRealmItFights: number | undefined) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), host, null, 'plain', { viewerPi: 0, theRealmItFights });
    return (weighed(1) / weighed(undefined)).toFixed(2);
  };
  test("a Divine realm's host counts the rule's factor against an Evil and an Undead realm; nothing against a Neutral one, nor a Good realm's host", () => {
    expect({
      againstEvil: theShareSmitingAdds('Divine', 'Evil', {}),
      againstUndead: theShareSmitingAdds('Divine', 'Undead', {}),
      againstNeutral: theShareSmitingAdds('Divine', 'Neutral', {}),
      aGoodRealms: theShareSmitingAdds('Good', 'Evil', {}),
    }).toEqual({ againstEvil: '1.50', againstUndead: '1.75', againstNeutral: '1.00', aGoodRealms: '1.00' });
  });
  test('its own crusade: the factor against the realm it crusades against while at war, the better of the two against the unholy, nothing at peace', () => {
    expect({
      againstNeutral: theShareSmitingAdds('Divine', 'Neutral', { crusade: true }),
      againstUndead: theShareSmitingAdds('Divine', 'Undead', { crusade: true }),
      atPeace: theShareSmitingAdds('Divine', 'Neutral', { crusade: true, war: false }),
    }).toEqual({ againstNeutral: '1.50', againstUndead: '1.75', atPeace: '1.00' });
  });

  /** Realm 1 of the creed given holds a province beside realm 0's, consecrated or not, its host standing there; the
   *  host's strength defending it over its strength defending ground not named, as realm 0 weighs it. */
  // One board for both cases, as above: each sets the ground holy or not afresh.
  let theHolyBoard: { b: ABoard; host: ReturnType<ABoard['hero']> } | undefined;
  const theShareHolyGroundAdds = (alignment: string, consecrated: boolean) => {
    if (!theHolyBoard) {
      const made = aBotBoard(SEED);
      made.G.relations = { ...made.G.relations, '0-1': 'enemy' };
      made.own(made.X, 0);
      made.own(made.must(made.ring1[0], 'neighbour'), 1);
      made.hero({ player: 0, at: made.X, troops: 1 });
      theHolyBoard = { b: made, host: made.hero({ player: 1, at: made.must(made.ring1[0], 'neighbour'), troops: 3 }) };
    }
    const { b, host } = theHolyBoard;
    const theirs = b.must(b.ring1[0], 'neighbour');
    Object.assign(b.must(b.G.players[0], 'realm 0'), { alignment: 'Neutral', race: 'Human', _encountered: [1] });
    Object.assign(b.must(b.G.players[1], 'realm 1'), {
      alignment,
      race: 'Human',
      _encountered: [0],
      consecratedProvIds: consecrated ? [theirs.id] : [],
    });
    const G = b.state();
    const weighed = (theProvinceItDefends: number | undefined) =>
      botBattleForce(theInputAComputerRealmPlansFrom(G, 0), host, null, 'plain', {
        defending: true,
        viewerPi: 0,
        theOwnerOfTheProvinceItDefends: 1,
        theProvinceItDefends,
      });
    return (weighed(theirs.id) / weighed(undefined)).toFixed(2);
  };
  test("a Divine realm's host defending its consecrated province counts the rule's ×1.5, as the viewer's map shows the holy ground; not on ground never consecrated", () => {
    expect({
      holy: theShareHolyGroundAdds('Divine', true),
      plain: theShareHolyGroundAdds('Divine', false),
    }).toEqual({ holy: '1.50', plain: '1.00' });
  });
});
