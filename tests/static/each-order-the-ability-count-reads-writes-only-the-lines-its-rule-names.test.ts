// Each order the ability count reads writes only the lines its rule names (B-17ap; A14, a maintainer, 29 November: only
// an order that takes effect is a use). The count (tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts)
// counts each such order by the lines it writes when it takes effect, and names the lines the turn writes when it
// refuses it. Here each order's resolver is read: every kind of line it writes is one of the two, or a line written
// beside them (a warning after the order takes effect, a turn to another field before the roll, the roll's outcome).
// A refusal or an effect added to the engine and not to the count fails here first.
// Its limit: it reads only the `kind:` literals in each resolver's own body and in the helpers named beside it (the
// king's orders' once-a-turn check, R-256: aKingsOrderGivenAlreadyThisTurnIsRefused; Perform Rite's Rites of
// Awakening, Supplanting and the Ley, resolveTheRiteOfAwakening, resolveTheRiteOfSupplanting and resolveTheRiteOfTheLey,
// and its check of a rite at a woken ritual site, isTheRiteRefusedAtTheRitualSite), so a line written by another
// helper it calls, or by the dispatcher before the resolver runs, is unseen (the Rite of the Ley's step, which the Move
// order's arrival tells in its own lines, a march's and not the count's; else none: the seven resolvers and the
// registry's dispatch).
//
// Level 0 (static): the resolvers' syntax trees; nothing runs. A unit case couldn't see a kind the count doesn't name.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { ROOT } from '../../tools/building-the-site/build.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The king's orders' check that each kind is given once a turn (R-256), which writes its refusal for each. */
const THE_KINGS_ORDERS_ONCE_A_TURN = {
  file: 'src/engine/orders/alignment/each-kind-of-kings-order-is-given-once-a-turn.ts',
  fn: 'aKingsOrderGivenAlreadyThisTurnIsRefused',
} as const;

/** Each order the count reads: its resolver (the file and the function), the helpers whose lines it writes, and the
 *  kinds it writes beside its effect and its refusals, each neither a use nor a refusal. */
const EACH_ORDER = [
  {
    key: 'consecrate',
    file: 'src/engine/orders/alignment/consecrate-a-divine-heros-order-to-sanctify-a-province-of-his-realm.ts',
    fn: 'resolveConsecrateOrder',
    helpers: [],
    beside: [],
  },
  {
    key: 'broker',
    file: 'src/engine/orders/alignment/broker-a-neutral-kings-order-to-hire-a-hero-or-buy-word-from-afar.ts',
    fn: 'resolveBrokerOrder',
    helpers: [THE_KINGS_ORDERS_ONCE_A_TURN],
    beside: [],
  },
  {
    key: 'perform-rite',
    file: 'src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts',
    fn: 'resolvePerformRiteOrder',
    // the Rite of Awakening's own resolver, in the same file (B-09j item 2)
    helpers: [
      {
        file: 'src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts',
        fn: 'resolveTheRiteOfAwakening',
      },
      {
        file: 'src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts',
        fn: 'resolveTheRiteOfSupplanting',
      },
      {
        file: 'src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts',
        fn: 'isTheRiteRefusedAtTheRitualSite',
      },
      {
        file: 'src/engine/orders/alignment/perform-rite-a-pagan-heros-rite-of-the-wild-hunt-or-blood-offering.ts',
        fn: 'resolveTheRiteOfTheLey',
      },
    ],
    beside: [],
  },
  {
    key: 'swear-a-vow',
    file: 'src/engine/orders/alignment/swear-a-vow-a-good-heros-order-to-take-one-of-the-five-vows.ts',
    fn: 'resolveSwearAVowOrder',
    helpers: [],
    beside: [],
  },
  {
    key: 'lend-the-kings-arm',
    file: 'src/engine/orders/alignment/lend-the-kings-arm-a-good-kings-order-to-lend-a-hero-his-level-in-a-skill.ts',
    fn: 'resolveLendTheKingsArmOrder',
    helpers: [THE_KINGS_ORDERS_ONCE_A_TURN],
    beside: [],
  },
  {
    key: 'blight-the-land',
    file: 'src/engine/orders/alignment/blight-the-land-an-undead-heros-order-to-blight-a-province-of-his-realm-for-good.ts',
    fn: 'resolveBlightTheLandOrder',
    helpers: [],
    beside: [],
  },
  {
    key: 'neutral-scholars',
    file: 'src/engine/orders/research-and-practice-orders-discoveries-skill-drills-and-rest.ts',
    fn: 'resolveResearchOrder',
    helpers: [],
    beside: [
      "a field's archives are spent and the research turns to another",
      'research brings two discoveries to light and one is to be kept',
      "research makes the field's last discovery",
      'the research roll succeeds but every discovery is already made',
      'research makes no discovery this turn',
    ],
  },
] as const;

/** Every kind of line the function writes: each `kind: '…'` of an object it builds (a type's is not one). */
function theKindsAFunctionWrites(file: string, fn: string): string[] | null {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(ROOT, file), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  let found: string[] | null = null;
  const collect = (node: ts.Node, into: string[]): void => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === 'kind' &&
      (ts.isStringLiteral(node.initializer) || ts.isNoSubstitutionTemplateLiteral(node.initializer))
    )
      into.push(node.initializer.text);
    ts.forEachChild(node, (child) => {
      collect(child, into);
    });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === fn) {
      found = [];
      collect(node, found);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

test.for(EACH_ORDER)('$key: each line $fn writes is a use, a refusal or a line beside them', (order) => {
  const rule = HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED[order.key];
  const written = theKindsAFunctionWrites(order.file, order.fn);
  expect(written, `${order.file} declares ${order.fn}`).not.toBeNull();
  for (const helper of order.helpers) {
    const itsKinds = theKindsAFunctionWrites(helper.file, helper.fn);
    expect(itsKinds, `${helper.file} declares ${helper.fn}`).not.toBeNull();
    written?.push(...(itsKinds ?? []));
  }
  const named = [...rule.takesEffectIn.map((l) => l.kind), ...rule.isRefusedIn, ...order.beside];
  expect([...new Set(written)].sort(), `the kinds ${order.fn} writes, against those its rule names`).toEqual(
    [...new Set(named)].sort(),
  );
});
