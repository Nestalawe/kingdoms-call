// Blight the Land (R-338, R-340): any hero of an Undead realm, the king too, blights the humanoid province
// of his realm he stands in, for good, for 3g: never a capital, never the wild's land, never twice. Captain Vesk of
// Grimholt (Undead) stands in Varn's Ford, a province of Grimholt's. Once blighted, no living company is raised there
// (a Recruit Armies order is refused, with a line), and it can never be consecrated (the Consecrate order's checks).
// Level 1 (unit): processOrder, called as the phase loop calls it, on the middle of a bot world made on the engine's
// modules (tests/lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts), so the order's row, its resolver
// and who may give it are reached as a turn reaches them; and the Consecrate checks on plain values. Not lower: the
// order is the dispatch's, its row's and the resolver's together. No dice.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Character,
  type Line,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';
import { whyAHeroMayNotConsecrateAProvince } from '../../src/engine/rules-on-plain-values/the-company-a-call-to-arms-musters-a-blood-offerings-companies-and-a-consecrations-checks.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const { processOrder } =
  await import('../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts');

/** Grimholt (realm 0, of the creed given) holding Varn's Ford (the middle, Human), its capital elsewhere, and Captain
 *  Vesk of Grimholt standing in it, the king if asked. */
const stage = (o: { creed?: string; king?: boolean } = {}) => {
  const b = board(engine, world, 0);
  plainRealms(b);
  const grimholt = must(b.G.players[0], 'realm 0');
  Object.assign(grimholt, { name: 'Grimholt', alignment: o.creed ?? 'Undead', gold: 20 });
  b.own(b.X, 0);
  Object.assign(b.X, { name: "Varn's Ford", race: 'Human', armyTypes: ['Shieldwall Levies', 'Yeoman Longbows'] });
  const vesk = hero(b, { player: 0, at: b.X, king: !!o.king });
  vesk.name = o.king ? 'King Morth' : 'Captain Vesk';
  return { b, vesk, grimholt, varnsFord: b.X };
};
const give = (b: Board, c: Character, action: string, target = '') => {
  b.tc._currentPhase = 0;
  processOrder(b.tc as never, c as never, { action, target, extra: '', desc: '' }, 0);
};
const blighted = (b: Board) => (b.G.world as { blightedProvIds?: number[] }).blightedProvIds ?? [];
const toldTo = (b: Board, c: Character) =>
  b
    .lines()
    .filter((l: Line) => l.charId === c.id)
    .map((l) => l.text);

describe('Blight the Land blights a province of the realm for good, for 3g (R-338)', () => {
  test("Captain Vesk blights Varn's Ford: the mark is laid, 3g paid, and Grimholt is told", () => {
    const { b, vesk, grimholt, varnsFord } = stage();
    give(b, vesk, 'blight_land');
    expect([blighted(b), grimholt['gold']]).toEqual([[varnsFord.id], 17]);
    expect(toldTo(b, vesk)).toEqual([
      "💀 Blight the Land — Captain Vesk blights Varn's Ford for 3g: for good, it pays 1 tax to whoever holds it, raises no living companies, and can never be made holy.",
    ]);
  });
  test('the king may give it too', () => {
    const { b, vesk, varnsFord } = stage({ king: true });
    give(b, vesk, 'blight_land');
    expect(blighted(b)).toEqual([varnsFord.id]);
  });
  test('refused in a capital (any realm’s), and nothing is paid', () => {
    const { b, vesk, grimholt, varnsFord } = stage();
    grimholt['homeProvinceId'] = varnsFord.id;
    give(b, vesk, 'blight_land');
    expect([blighted(b), grimholt['gold']]).toEqual([[], 20]);
    expect(toldTo(b, vesk)).toEqual(["Captain Vesk: Varn's Ford is a capital, and a capital is never blighted."]);
  });
  test("the realm's map marks another realm's founding capital it holds as one, for the order form and the bots to refuse (R-338)", async () => {
    const { b, varnsFord } = stage();
    Object.assign(must(b.G.players[1], 'realm 1'), { name: 'Eastmarch', homeProvinceId: varnsFord.id });
    const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
    const { buildTurnReport } = await import('../../src/views/turn-report.ts');
    const view = playerView(b.G as never, 0);
    const report = buildTurnReport(view) as { worldMeta?: { provinces?: ({ id: number } | null)[] } };
    const onTheMap = report.worldMeta?.provinces?.find((p) => p?.id === varnsFord.id);
    expect([view.provinces[varnsFord.id], onTheMap]).toMatchObject([
      { isHomeCapitalOfOwner: false, isAFoundingCapital: true },
      { isHomeCapitalOfOwner: false, isAFoundingCapital: true },
    ]);
  });
  test("the wild's land is blighted as any land (R-529): Creature and Monster land alike, and no beast is raised there after", () => {
    for (const [race, theBeast] of [
      ['Primal:Bear', 'Great Bears'],
      ['Primal:Troll', 'Cave Trolls'],
    ] as const) {
      const { b, vesk, grimholt, varnsFord } = stage();
      Object.assign(varnsFord, { race, armyTypes: [theBeast] });
      give(b, vesk, 'blight_land');
      expect([blighted(b), grimholt['gold']], race).toEqual([[varnsFord.id], 17]);
      give(b, vesk, 'recruit', `${theBeast}|1`);
      expect([vesk.armies.length, grimholt['gold']], race).toEqual([0, 17]);
      expect(toldTo(b, vesk).at(-1), race).toBe(
        "Captain Vesk cannot raise living companies in Varn's Ford: the land is blighted.",
      );
    }
  });
  test('refused at sea (R-529), in a sea province Grimholt holds, and nothing is paid', () => {
    const { b, vesk, grimholt, varnsFord } = stage();
    Object.assign(varnsFord, { terrain: 'sea', race: null, armyTypes: [] });
    give(b, vesk, 'blight_land');
    expect([blighted(b), grimholt['gold']]).toEqual([[], 20]);
    expect(toldTo(b, vesk)).toEqual(["Captain Vesk: Varn's Ford is open sea, and the sea is never blighted."]);
  });
  test('refused a second time: it is blighted already, and the second costs nothing', () => {
    const { b, vesk, grimholt, varnsFord } = stage();
    give(b, vesk, 'blight_land');
    give(b, vesk, 'blight_land');
    expect([blighted(b), grimholt['gold']]).toEqual([[varnsFord.id], 17]);
    expect(toldTo(b, vesk).at(-1)).toBe("Captain Vesk: Varn's Ford is blighted already.");
  });
  test("refused in a province Grimholt doesn't hold", () => {
    const { b, vesk, varnsFord } = stage();
    b.own(varnsFord, 1);
    give(b, vesk, 'blight_land');
    expect(blighted(b)).toEqual([]);
    expect(toldTo(b, vesk)).toEqual([
      "Captain Vesk: Varn's Ford is not your realm's — you may blight only land your realm holds.",
    ]);
  });
  test('refused when the treasury cannot pay', () => {
    const { b, vesk, grimholt } = stage();
    grimholt['gold'] = 2;
    give(b, vesk, 'blight_land');
    expect([blighted(b), grimholt['gold']]).toEqual([[], 2]);
    expect(toldTo(b, vesk)).toEqual(['Captain Vesk: the treasury cannot pay 3g to blight the land.']);
  });
  test('a hero of a realm of another creed: refused', () => {
    const { b, vesk } = stage({ creed: 'Evil' });
    give(b, vesk, 'blight_land');
    expect(blighted(b)).toEqual([]);
    expect(toldTo(b, vesk)).toEqual(['Captain Vesk: only the heroes of an Undead realm blight the land.']);
  });
});

describe('blighted land raises no living companies (R-338), and is never made holy (R-340)', () => {
  test("a Recruit Armies order in blighted Varn's Ford is refused, with a line, and nothing is paid", () => {
    const { b, vesk, grimholt } = stage();
    give(b, vesk, 'blight_land');
    give(b, vesk, 'recruit', 'Shieldwall Levies|1');
    expect([vesk.armies.length, grimholt['gold']]).toEqual([0, 17]);
    expect(toldTo(b, vesk).at(-1)).toBe(
      "Captain Vesk cannot raise living companies in Varn's Ford: the land is blighted.",
    );
  });
  test("the report's order data offers no living company in blighted Varn's Ford, and the computer realm raises none there, as the turn (mercenaries aside)", async () => {
    const { b, vesk, grimholt, varnsFord } = stage();
    // Grimholt's capital, so its computer realm wants a garrison there too; the mark is laid on the world itself (the order
    // refuses a capital, but the turn refuses a living company on any blighted land)
    grimholt['homeProvinceId'] = varnsFord.id;
    varnsFord['armyTypes'] = ['Shieldwall Levies', 'Yeoman Longbows', 'Human Garrison'];
    const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
    const { buildTurnReport } = await import('../../src/views/turn-report.ts');
    const { botFieldRecruitTokensCore, botGarrisonOrder } = await import('../../src/engine/bots/strategy.ts');
    const { theInputAComputerRealmPlansFrom } =
      await import('../../src/engine/bots/the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts');
    const whatEachOffers = () => {
      const report = buildTurnReport(playerView(b.G as never, 0)) as {
        provinceOrderData?: Record<number, { canRecruit?: unknown; blighted?: unknown }>;
      };
      const pd = report.provinceOrderData?.[varnsFord.id];
      const aLedger = () => ({
        budget: 50,
        upkeep: 0,
        upkeepCap: 40,
        income: 0,
        warFooting: false,
        recruitedByProv: {},
      });
      const input = theInputAComputerRealmPlansFrom(b.G as never, 0);
      return {
        theReportsCanRecruit: pd?.canRecruit,
        theReportsBlighted: pd?.blighted ?? false,
        theBotsFieldRecruits: botFieldRecruitTokensCore(input, vesk as never, varnsFord, aLedger()).length > 0,
        theBotsGarrison: botGarrisonOrder(input, varnsFord, aLedger()) !== null,
      };
    };
    expect(whatEachOffers()).toEqual({
      theReportsCanRecruit: true,
      theReportsBlighted: false,
      theBotsFieldRecruits: true,
      theBotsGarrison: true,
    });
    Object.assign(b.G.world, { blightedProvIds: [varnsFord.id] });
    expect(whatEachOffers()).toEqual({
      theReportsCanRecruit: false,
      theReportsBlighted: true,
      theBotsFieldRecruits: false,
      theBotsGarrison: false,
    });
  });
  test('the Consecrate checks refuse a blighted province, before its other checks', () => {
    const facts = {
      theProvinceId: 7,
      itIsHisRealms: true,
      theCapital: () => 6,
      theConsecrated: () => [],
      theProvincesBesideIt: () => [6],
      hisWhiteAsItCounts: () => 5,
      theTreasury: () => 50,
    };
    expect([
      whyAHeroMayNotConsecrateAProvince({ ...facts, isItBlighted: () => true }).refused,
      whyAHeroMayNotConsecrateAProvince({ ...facts, isItBlighted: () => false }).refused,
    ]).toEqual(['it is blighted', null]);
  });
});
