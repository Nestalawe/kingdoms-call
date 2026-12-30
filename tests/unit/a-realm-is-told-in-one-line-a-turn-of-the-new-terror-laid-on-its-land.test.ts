// R-574: a realm is told, in its Realm Events, when new Terror is laid on land it holds: one line a turn, naming each
// province, the stacks there as the new turn begins, and whose Terror it is once it has met that realm ("a realm you
// have not met" before). An Evil victory (its neighbours included), a hero slain by an Evil realm's hero, and Spread
// Dread's new stack are told alike; the line names no hero, no cause and no duration (R-573). Spread Dread that only
// renews is not told, nor a province lost before the turn's end, nor one freed of its Terror; and only the holder reads it.
// Level 1 (unit): the three ways Terror is laid (src/engine/battle/evil-terror.ts, and Spread Dread through processOrder)
// and then the new turn's first part, called as resolveTurn calls them, on the middle of a bot world made on the
// engine's modules. Not lower: what is told joins the turn's record of new stacks to the world as the new turn finds it.
import { expect, test } from 'vitest';
import {
  board,
  botWorld,
  hero,
  loadTheEngineOnItsModules,
  must,
  quietEngineLog,
  type Board,
  type Province,
} from '../lib/the-middle-of-a-bot-world-in-a-turn-on-the-engines-modules.ts';
import { plainRealms } from '../lib/recruit-hire-and-realm-works-order-cases.ts';

const engine = await loadTheEngineOnItsModules({ seed: Number(process.env['KC_SEED']) >>> 0 || 1 });
quietEngineLog(engine);
const world = botWorld(engine, 3, { cols: 10, rows: 8 });
const { processOrder } =
  await import('../../src/engine/orders/order-dispatch-the-checks-before-a-hero-order-and-the-switch.ts');
const { spreadTerror, layTerrorWhereAnEvilRealmsHeroSlaysAHero } =
  await import('../../src/engine/battle/evil-terror.ts');
const { setProvinceOwner } = await import('../../src/engine/realms/relations-and-captures.ts');
const { liftEveryStackOfTerrorFromAProvince } =
  await import('../../src/engine/world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts');
const { newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns } =
  await import('../../src/engine/turn/new-turn-counter-king-succession-summons-and-spells-end-and-the-grand-designs.ts');

/** Grimholt (realm 0, Evil); Esterhold (realm 1, Neutral) holding Fernwick (the middle) and Brackmoor beside it; Vesk
 *  (realm 2, Evil), holding nothing there. Turn 7. No realm has met another. */
const stage = () => {
  const b = board(engine, world, 0);
  plainRealms(b);
  b.G.turn = 7;
  const names: [string, string][] = [
    ['Grimholt', 'Evil'],
    ['Esterhold', 'Neutral'],
    ['Vesk', 'Evil'],
  ];
  names.forEach(([name, alignment], i) =>
    Object.assign(must(b.G.players[i], `realm ${String(i)}`), { name, alignment, _encountered: [] }),
  );
  const brackmoor = must(b.ring1[0], 'a province beside the middle');
  for (const p of b.ring1) b.own(p, null);
  b.own(b.X, 1);
  b.own(brackmoor, 1);
  b.X.name = 'Fernwick';
  brackmoor.name = 'Brackmoor';
  return {
    b,
    fernwick: b.X,
    brackmoor,
    meets: (from: number, to: number) => Object.assign(must(b.G.players[from], 'it'), { _encountered: [to] }),
  };
};
const win = (b: Board, at: Province, by = 0) => {
  spreadTerror(b.tc as never, at as never, by, null);
};
const theNewTurn = (b: Board) => {
  newTurnCounterKingSuccessionSummonsAndSpellsEndAndTheGrandDesigns(b.tc as never);
};
/** The lines of new Terror, whoever reads them, as the turn's log holds them. */
const told = (b: Board) => b.lines().filter((l) => l.text.startsWith('💀 New Terror on your land'));
const FIGHT_WEAKER = 'Armies defending there fight weaker against the realm whose Terror it is and its allies.';

test('an Evil victory at Fernwick, twice: its holder alone is told, in one line, of each province it holds and the final count', () => {
  const { b, fernwick, brackmoor } = stage();
  win(b, fernwick);
  win(b, fernwick);
  layTerrorWhereAnEvilRealmsHeroSlaysAHero(b.tc as never, brackmoor as never, 0);
  theNewTurn(b);
  const lines = told(b);
  const inTheWorldsOrder = [
    { id: fernwick.id, words: 'Fernwick: 2 stacks of a realm you have not met.' },
    { id: brackmoor.id, words: 'Brackmoor: 3 stacks of a realm you have not met.' },
  ].sort((x, y) => x.id - y.id);
  expect(lines.map((l) => l.text)).toEqual([
    `💀 New Terror on your land. ${inTheWorldsOrder.map((p) => p.words).join(' ')} ${FIGHT_WEAKER}`,
  ]);
  // no hero and not a fight's line, or the report files it away from Realm Events
  expect(lines.map((l) => [l.targets, l.charId ?? null, l.type])).toEqual([[[1], null, 'system']]);
});

test('the Terror’s realm is named once the holder has met it, whoever laid the new stack; and a stack that fades as the turn begins is not counted', () => {
  const { b, fernwick, meets } = stage();
  Object.assign(fernwick, {
    _terrorStacks: 2,
    _terrorTurn: 6,
    _terrorLaidOnTurns: [5, 6],
    _terrorisedBy: 2,
    _terrorPct: 0.1,
  });
  meets(1, 2);
  layTerrorWhereAnEvilRealmsHeroSlaysAHero(b.tc as never, fernwick as never, 0);
  theNewTurn(b);
  expect(told(b).map((l) => l.text)).toEqual([
    `💀 New Terror on your land. Fernwick: 2 stacks of Vesk's. ${FIGHT_WEAKER}`,
  ]);
});

test('Spread Dread: a new stack is told, naming neither the hero nor the order; one that only renews is not', () => {
  const spreadDread = (staged: ReturnType<typeof stage>) => {
    const mord = hero(staged.b, { player: 0, at: staged.fernwick });
    mord.name = 'Captain Mord';
    staged.b.tc._currentPhase = 0;
    processOrder(staged.b.tc as never, mord as never, { action: 'spread_dread', target: '', extra: '', desc: '' }, 0);
    theNewTurn(staged.b);
    return told(staged.b).map((l) => l.text);
  };
  const anew = stage();
  anew.meets(1, 0);
  expect(spreadDread(anew)).toEqual([`💀 New Terror on your land. Fernwick: 1 stack of Grimholt's. ${FIGHT_WEAKER}`]);
  const renewed = stage();
  Object.assign(renewed.fernwick, {
    _terrorStacks: 1,
    _terrorTurn: 6,
    _terrorLaidOnTurns: [6],
    _terrorisedBy: 0,
    _terrorPct: 0.1,
  });
  expect(spreadDread(renewed)).toEqual([]);
  expect(renewed.fernwick['_terrorLaidOnTurns'], 'staged: the stack was renewed').toEqual([7]);
});

test('nothing is told of a province lost since, of one freed of its Terror, or of land no realm holds', () => {
  const { b, fernwick, brackmoor } = stage();
  win(b, fernwick);
  setProvinceOwner(b.tc as never, fernwick, 2, null);
  liftEveryStackOfTerrorFromAProvince(brackmoor as never);
  theNewTurn(b);
  expect(told(b)).toEqual([]);
  expect(
    b.ring1.some((p) => p.owner == null && p['_terrorStacks'] === 1),
    'staged: Terror lies on land no realm holds',
  ).toBe(true);
});
