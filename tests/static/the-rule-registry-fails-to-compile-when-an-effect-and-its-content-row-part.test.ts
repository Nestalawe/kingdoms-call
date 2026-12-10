// The rule registry fails to compile when an effect and its content row part (plan P1-19, Decisions 2 and 3): the
// registry (src/engine/rules/the-registry-of-content-effects.ts) ends with `satisfies Record<UnitAbilitySlug,
// UnitAbilityEntry>`, where UnitAbilitySlug is the keys of the content's rows (src/content/unit-abilities-their-names-
// numbers-and-words.ts). TypeScript compiles copies of the two files and of what they import, each with one fault
// planted, and must refuse each, naming the slug:
// - a content row with no entry (TS1360: the registry doesn't satisfy its type, the slug missing);
// - an entry with no content row (TS2353: a key the type doesn't know);
// - an entry with an effect at a stage that has no signature yet, and at a hook point that has none (both `never`
//   until their family's first row writes them: plan P1-19's Choice 1; TS2322). Since P1-19d every stage of `strength`
//   and `fate` has its signature, so the copy plants a stage typed `never` in `fate` beside the entry on it: the check
//   is of the mechanism a later family's first row leans on while it writes its stages. Since P1-19g `volley` has its
//   signature too, so the hook point's plant was on `movementCost`; since P1-19af that has its signature, so the plant
//   was on `turnStart`; since P1-19ag every hook point has its signature, so the copy plants a hook point typed `never`
//   beside `turnStart`, as it plants the stage, and the entry on it.
// Since P1-19m the items' registry (src/engine/rules/the-registry-of-magic-item-effects.ts) ends the same way, `satisfies
// Record<MagicItemEffectSlug, MagicItemEffectEntry>`, on the keys of its content rows (src/content/magic-item-effects-
// their-names-numbers-and-words.ts), and the copies plant the same two faults in it: an item's effect row with no entry
// (TS1360) and an entry with no row (TS2353), each naming the slug. Since P1-19u the spells' registry
// (src/engine/rules/the-registry-of-spell-effects.ts) ends the same way, `satisfies Record<SpellSlug, SpellEffectEntry>`,
// on the keys of its content rows (src/content/spell-effects-their-names-numbers-and-words.ts), and the copies plant the
// same two faults in it. Since P1-19aa the discoveries' registry (src/engine/rules/the-registry-of-discovery-effects.ts)
// ends the same way, `satisfies Record<DiscoveryEffectSlug, DiscoveryEffectEntry>`, on the keys of its content rows (the
// kinds of effect it holds: src/content/discovery-effects-their-kinds-numbers-and-words.ts), and the copies plant the
// same two faults in it. Since P1-19ai the guardian perks' registry (src/engine/rules/the-registry-of-guardian-perks.ts)
// ends the same way, `satisfies Record<GuardianPerkSlug, GuardianPerkEntry>`, on the keys of its content rows (the kinds
// of perk: src/content/guardian-perks-their-kinds-numbers-and-words.ts), and the copies plant the same two faults in it.
// Since P1-19at1 the alignment abilities' registry (src/engine/rules/the-registry-of-alignment-abilities.ts) ends the
// same way, `satisfies Record<AlignmentAbilitySlug, AlignmentAbilityEntry>`, on the keys of its content rows (the
// abilities: src/content/alignment-abilities-their-keys-names-numbers-and-words.ts), and the copies plant the same two
// faults in it.
// Since B-06c the economy's registry (src/engine/rules/the-registry-of-the-economys-rules.ts) ends the same way,
// `satisfies Record<TheEconomysRuleSlug, EconomysRuleEntry>`, on the keys of its content rows (the rules of a realm's
// gold: src/content/the-economys-rules-their-keys-names-and-numbers.ts), and the copies plant the same two faults in it.
// Since B-06i the minor titles' registry (src/engine/rules/the-registry-of-the-minor-titles-perks.ts) ends the same way,
// `satisfies Record<AMinorTitlesSlug, TheEffectsOfAMinorTitlesPerkAtEachHookPoint>`, on the keys of its content rows
// (the minor titles, MINOR_TITLES: src/content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-
// holder-is-found.ts), and the copies plant the same two faults in it: a title's row with no entry (TS1360) and an
// entry with no row (TS2353), each naming the slug.
// Since B-06o the Imperial Titles' registry (src/engine/rules/the-registry-of-the-imperial-titles-effects.ts) ends the
// same way, `satisfies Record<AnImperialTitlesSlug, TheEffectsOfAnImperialTitleAtEachHookPoint>`, on the slugs of
// TITLE_DEFS' rows (src/content/kingdoms-call-data.ts: a row's key must be one), and the copies plant the same two
// faults in it: a slug with no entry (TS1360) and an entry with no slug (TS2353), each naming the slug.
// Since B-06ae the race gifts' registry (src/engine/rules/the-registry-of-the-race-gifts.ts) ends the same way,
// `satisfies Record<RaceGiftSlug, RaceGiftEntry>`, on the keys of its content rows (the race gifts:
// src/content/the-race-gifts-their-keys-races-and-numbers.ts), and the copies plant the same two faults in it.
// The hero orders' registry (src/engine/orders/the-registry-of-the-hero-orders-each-kinds-resolver-keyed-by-its-row.ts,
// B-06ao) ends the same way, but imports the engine's resolvers, so it is not among these copies: its compile test is
// tests/static/an-order-kind-with-no-resolver-in-the-hero-orders-registry-fails-to-compile.test.ts.
// The files as they are compile with no error. Level 0 (static): the compiler reads the copies and nothing runs; a
// lower level has nothing to read. The copies hold only src/content/, src/engine/rules/ and (since P1-19m)
// src/engine/rules-on-plain-values/ (the registries import nothing else: npm run lint:arch), so each compiles on its own
// with tsconfig.json's settings. Each copy is whole: its program reads every file of it, the ten registries its roots.
// The copy as it is is written once, and each planted copy is a program of its own over it, with the planted texts
// read in place of those files'. Each program is built from the last (TypeScript's incremental builder, as `tsc
// --watch` uses): a file a copy leaves as it is keeps its syntax tree, and only the files a change reaches (the
// planted files, the last copy's, and every file that reads them) are checked again, so the 15,000-line data file is
// checked again only when a plant reaches it. The copies are split by registry, one test each ("as they are" first):
// no test holds more than four copies, and each one's limit is one TypeScript program's (the first program built,
// over the whole copy, is the longest).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';
import { afterAll, expect, test } from 'vitest';
import { filesUnder, ROOT } from '../../tools/building-the-site/build.ts';
import { timeLimitForTheWork } from '../lib/time-limits.ts';

const REGISTRY = 'src/engine/rules/the-registry-of-content-effects.ts';
const ROWS = 'src/content/unit-abilities-their-names-numbers-and-words.ts';
const ITEMS_REGISTRY = 'src/engine/rules/the-registry-of-magic-item-effects.ts';
const ITEMS_ROWS = 'src/content/magic-item-effects-their-names-numbers-and-words.ts';
const SPELLS_REGISTRY = 'src/engine/rules/the-registry-of-spell-effects.ts';
const SPELLS_ROWS = 'src/content/spell-effects-their-names-numbers-and-words.ts';
const DISCOVERIES_REGISTRY = 'src/engine/rules/the-registry-of-discovery-effects.ts';
const DISCOVERIES_ROWS = 'src/content/discovery-effects-their-kinds-numbers-and-words.ts';
const PERKS_REGISTRY = 'src/engine/rules/the-registry-of-guardian-perks.ts';
const PERKS_ROWS = 'src/content/guardian-perks-their-kinds-numbers-and-words.ts';
const ABILITIES_REGISTRY = 'src/engine/rules/the-registry-of-alignment-abilities.ts';
const ABILITIES_ROWS = 'src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';
const ECONOMY_REGISTRY = 'src/engine/rules/the-registry-of-the-economys-rules.ts';
const ECONOMY_ROWS = 'src/content/the-economys-rules-their-keys-names-and-numbers.ts';
const MINOR_TITLES_REGISTRY = 'src/engine/rules/the-registry-of-the-minor-titles-perks.ts';
const MINOR_TITLES_ROWS =
  'src/content/the-minor-titles-their-keys-names-perks-requirements-and-how-each-holder-is-found.ts';
const IMPERIAL_TITLES_REGISTRY = 'src/engine/rules/the-registry-of-the-imperial-titles-effects.ts';
const RACE_GIFTS_REGISTRY = 'src/engine/rules/the-registry-of-the-race-gifts.ts';
const RACE_GIFTS_ROWS = 'src/content/the-race-gifts-their-keys-races-and-numbers.ts';
/** The Imperial Titles' rows are TITLE_DEFS, in the data file, whose slugs are its type AnImperialTitlesSlug. */
const IMPERIAL_TITLES_ROWS = 'src/content/kingdoms-call-data.ts';
/** The files a copy holds, whose errors it reads: the content and the registry's folder (since P1-19m, the items' rows; since P1-19u, the spells';
 *  since P1-19aa, the discoveries' kinds; since P1-19ai, the guardian perks' kinds; since P1-19at1, the alignment
 *  abilities; since B-06c, the economy's rules; since B-06i, the minor titles; since B-06ae, the race gifts; since B-09b,
 *  the hero orders' keys). */
const COPIED = [
  'src/content/kingdoms-call-data.ts',
  ROWS,
  ITEMS_ROWS,
  SPELLS_ROWS,
  DISCOVERIES_ROWS,
  PERKS_ROWS,
  ABILITIES_ROWS,
  ECONOMY_ROWS,
  MINOR_TITLES_ROWS,
  RACE_GIFTS_ROWS,
  // the hero orders' keys, which the vows' bonds read (B-09b, item 10), and the mastery orders they list
  'src/content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts',
  'src/content/mastery-orders-their-keys-names-skills-and-levels.ts',
  ...filesUnder(path.join(ROOT, 'src', 'engine', 'rules')).map((f) => `src/engine/rules/${f}`),
];
/** And, since P1-19m, the rules on plain values, which the items' effects read (they import only themselves and the
 *  content): copied as they are, beside the others, and not read for errors (a copy's program holds only those the
 *  registries reach). */
const BESIDE = filesUnder(path.join(ROOT, 'src', 'engine', 'rules-on-plain-values')).map(
  (f) => `src/engine/rules-on-plain-values/${f}`,
);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-the-rule-registry-'));
afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** `text` with `from` replaced by `to`, where `from` is found exactly once (else the plant would miss: it throws). */
function replacedOnce(text: string, from: string, to: string): string {
  const at = text.indexOf(from);
  if (at < 0 || text.includes(from, at + 1)) throw new Error(`the plant's anchor is not in the file once: ${from}`);
  return text.slice(0, at) + to + text.slice(at + from.length);
}

const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const WYRMSCALE_ENTRY =
  "  wyrmscale: { strength: { 'the whole force': THE_STRENGTH_OF_A_UNIT_IN_ITS_FORCE.wyrmscale } },\n";
const SPIRITWRACK_ENTRY = `  spiritwrack: {
    strength: {
      'a battle spell is cast before the battle': A_BATTLE_SPELL_CAST_BEFORE_THE_BATTLE.spiritwrack,
      'a battle spell has something to strike': A_BATTLE_SPELL_HAS_SOMETHING_TO_STRIKE.spiritwrack,
    },
    personalCombat: { 'a combat spell takes hold': A_COMBAT_SPELL_THAT_HARMS_TAKES_HOLD.spiritwrack },
  },
`;
const SIEGECRAFT_ENTRY =
  '  siegecraft: { strength: { "a realm\'s discoveries add to a siege": A_REALMS_DISCOVERIES_ADD_TO_A_SIEGE.siegecraft } },\n';
const THORNS_ENTRY = '  thorns: {},\n';
const NEUTRAL_TRADE_ENTRY = `  'neutral-trade': {
    turnEnd: { "a realm's alignment adds to its tax": A_REALMS_ALIGNMENT_ADDS_TO_ITS_TAX['neutral-trade'] },
  },
`;
const THE_THIEF_NETWORK_ENTRY = `  'the-thief-network': {
    turnEnd: {
      "a realm's gold beyond its tax from a hero's mastery":
        A_REALMS_GOLD_BEYOND_ITS_TAX_FROM_A_HEROS_MASTERY['the-thief-network'],
    },
  },
`;
/** The Imperial Titles' registry's last line, which no row fills (a planted entry goes before it). */
const THE_IMPERIAL_TITLES_REGISTRYS_END =
  '} satisfies Record<AnImperialTitlesSlug, TheEffectsOfAnImperialTitleAtEachHookPoint>;';
/** The race gifts' registry's last line, which no row fills (a planted entry goes before it). */
const THE_RACE_GIFTS_REGISTRYS_END = '} satisfies Record<RaceGiftSlug, RaceGiftEntry>;';
/** The minor titles' registry's last line, which no row fills (a planted entry goes before it). */
const THE_MINOR_TITLES_REGISTRYS_END =
  '} satisfies Record<AMinorTitlesSlug, TheEffectsOfAMinorTitlesPerkAtEachHookPoint>;';
const UNDEAD_BONUS_ENTRY =
  "  'undead-bonus': { strength: { \"the commander's items\": THE_COMMANDERS_ITEMS['undead-bonus'] } },\n";

/** Each copy: its name, and the files it changes (by path from the repository's root) with their planted text. */
const PLANTS: Record<string, Record<string, string>> = {
  'as they are': {},
  'a content row with no entry': {
    [ROWS]: replacedOnce(
      read(ROWS),
      '} as const satisfies Record<string, AUnitAbilityAsTheBooksWriteIt>;',
      "  'planted-ability': { unit: 'Goblin Horde', name: 'Planted Ability', numbers: {} },\n} as const satisfies Record<string, AUnitAbilityAsTheBooksWriteIt>;",
    ),
  },
  'an entry with no content row': {
    [REGISTRY]: replacedOnce(read(REGISTRY), WYRMSCALE_ENTRY, WYRMSCALE_ENTRY + "  'planted-ability': {},\n"),
  },
  'an effect at a stage with no signature yet': {
    [REGISTRY]: replacedOnce(
      replacedOnce(
        read(REGISTRY),
        "    readonly 'a beaten unit fails its demotion roll': (",
        "    readonly 'a planted stage with no signature yet': never;\n    readonly 'a beaten unit fails its demotion roll': (",
      ),
      WYRMSCALE_ENTRY,
      "  wyrmscale: {\n    strength: { 'the whole force': THE_STRENGTH_OF_A_UNIT_IN_ITS_FORCE.wyrmscale },\n    fate: { 'a planted stage with no signature yet': () => null },\n  },\n",
    ),
  },
  'an effect at a hook point with no signature yet': {
    [REGISTRY]: replacedOnce(
      replacedOnce(
        read(REGISTRY),
        '  readonly turnStart: {',
        '  readonly aPlantedHookPointWithNoSignatureYet: never;\n  readonly turnStart: {',
      ),
      WYRMSCALE_ENTRY,
      "  wyrmscale: {\n    strength: { 'the whole force': THE_STRENGTH_OF_A_UNIT_IN_ITS_FORCE.wyrmscale },\n    aPlantedHookPointWithNoSignatureYet: { \"a unit's step\": () => 1 },\n  },\n",
    ),
  },
  "an item's effect row with no entry": {
    [ITEMS_ROWS]: replacedOnce(
      read(ITEMS_ROWS),
      '} as const satisfies Record<string, AMagicItemEffectAsItsTextsWriteIt>;',
      "  'planted-effect': { name: 'Planted Effect', carriedAs: { stat: 'plantedBonus' }, numbers: {} },\n} as const satisfies Record<string, AMagicItemEffectAsItsTextsWriteIt>;",
    ),
  },
  "an item's effect entry with no row": {
    [ITEMS_REGISTRY]: replacedOnce(
      read(ITEMS_REGISTRY),
      UNDEAD_BONUS_ENTRY,
      UNDEAD_BONUS_ENTRY + "  'planted-effect': {},\n",
    ),
  },
  "a spell's row with no entry": {
    [SPELLS_ROWS]: replacedOnce(
      read(SPELLS_ROWS),
      '} as const satisfies Record<string, ASpellAsItsTextsWriteIt>;',
      "  'planted-spell': { name: 'Planted Spell', fn: 'planted_spell' },\n} as const satisfies Record<string, ASpellAsItsTextsWriteIt>;",
    ),
  },
  "a spell's entry with no row": {
    [SPELLS_REGISTRY]: replacedOnce(
      read(SPELLS_REGISTRY),
      SPIRITWRACK_ENTRY,
      SPIRITWRACK_ENTRY + "  'planted-spell': {},\n",
    ),
  },
  "a discovery kind's row with no entry": {
    [DISCOVERIES_ROWS]: replacedOnce(
      read(DISCOVERIES_ROWS),
      '} as const satisfies Record<string, AKindOfDiscoveryEffect>;',
      "  'planted-kind': { kind: 'plantedKind' },\n} as const satisfies Record<string, AKindOfDiscoveryEffect>;",
    ),
  },
  "a discovery kind's entry with no row": {
    [DISCOVERIES_REGISTRY]: replacedOnce(
      read(DISCOVERIES_REGISTRY),
      SIEGECRAFT_ENTRY,
      SIEGECRAFT_ENTRY + "  'planted-kind': {},\n",
    ),
  },
  "a guardian perk kind's row with no entry": {
    [PERKS_ROWS]: replacedOnce(
      read(PERKS_ROWS),
      '} as const satisfies Readonly<Record<string, AKindOfGuardianPerk>>;',
      "  'planted-perk': { carriedAs: { ward: 'plantedWard' }, theValueAtEachGrade: [1, 2, 3, 4], itsNumberIsWritten: 'as it is', itsWords: '{N}', inTheRulebook: { row: 'Planted', aCellWritesIt: '{N}' } },\n} as const satisfies Readonly<Record<string, AKindOfGuardianPerk>>;",
    ),
  },
  "a guardian perk kind's entry with no row": {
    [PERKS_REGISTRY]: replacedOnce(read(PERKS_REGISTRY), THORNS_ENTRY, THORNS_ENTRY + "  'planted-perk': {},\n"),
  },
  "an alignment ability's row with no entry": {
    [ABILITIES_ROWS]: replacedOnce(
      read(ABILITIES_ROWS),
      '} as const satisfies Readonly<Record<string, AnAlignmentAbility>>;',
      "  'planted-ability': { howItIsUsed: 'always on', alignment: 'Good', theNumbers: {} },\n} as const satisfies Readonly<Record<string, AnAlignmentAbility>>;",
    ),
  },
  "an alignment ability's entry with no row": {
    [ABILITIES_REGISTRY]: replacedOnce(
      read(ABILITIES_REGISTRY),
      NEUTRAL_TRADE_ENTRY,
      NEUTRAL_TRADE_ENTRY + "  'planted-ability': {},\n",
    ),
  },
  "an economy's rule's row with no entry": {
    [ECONOMY_ROWS]: replacedOnce(
      read(ECONOMY_ROWS),
      '} as const satisfies Readonly<Record<string, ARuleOfTheEconomy>>;',
      "  'planted-rule': { name: 'Planted Rule', theNumbers: {} },\n} as const satisfies Readonly<Record<string, ARuleOfTheEconomy>>;",
    ),
  },
  "an economy's rule's entry with no row": {
    [ECONOMY_REGISTRY]: replacedOnce(
      read(ECONOMY_REGISTRY),
      THE_THIEF_NETWORK_ENTRY,
      THE_THIEF_NETWORK_ENTRY + "  'planted-rule': {},\n",
    ),
  },
  "a minor title's row with no entry": {
    [MINOR_TITLES_ROWS]: replacedOnce(
      read(MINOR_TITLES_ROWS),
      '] as const satisfies readonly AMinorTitleAsItsRowWritesIt[];',
      "  { key: 'planted-title', name: 'The Planted', perk: 'p', req: 'r', howTheHolderIsFound: { theMeasure: 'the merits he has earned' } },\n] as const satisfies readonly AMinorTitleAsItsRowWritesIt[];",
    ),
  },
  "a minor title's entry with no row": {
    [MINOR_TITLES_REGISTRY]: replacedOnce(
      read(MINOR_TITLES_REGISTRY),
      THE_MINOR_TITLES_REGISTRYS_END,
      "  'planted-title': {},\n" + THE_MINOR_TITLES_REGISTRYS_END,
    ),
  },
  "an Imperial Title's slug with no entry": {
    [IMPERIAL_TITLES_ROWS]: replacedOnce(
      read(IMPERIAL_TITLES_ROWS),
      "  | 'wild';\n",
      "  | 'wild'\n  | 'planted-title';\n",
    ),
  },
  "an Imperial Title's entry with no slug": {
    [IMPERIAL_TITLES_REGISTRY]: replacedOnce(
      read(IMPERIAL_TITLES_REGISTRY),
      THE_IMPERIAL_TITLES_REGISTRYS_END,
      "  'planted-title': {},\n" + THE_IMPERIAL_TITLES_REGISTRYS_END,
    ),
  },
  "a race gift's row with no entry": {
    [RACE_GIFTS_ROWS]: replacedOnce(
      read(RACE_GIFTS_ROWS),
      '} as const satisfies Record<string, ARaceGift>;',
      "  'planted-gift': { name: 'Planted Gift', race: 'Human' },\n} as const satisfies Record<string, ARaceGift>;",
    ),
  },
  "a race gift's entry with no row": {
    [RACE_GIFTS_REGISTRY]: replacedOnce(
      read(RACE_GIFTS_REGISTRY),
      THE_RACE_GIFTS_REGISTRYS_END,
      "  'planted-gift': {},\n" + THE_RACE_GIFTS_REGISTRYS_END,
    ),
  },
};

/** The slug a compiler message is about: the key a `satisfies` found missing, or the key it doesn't know; else, for a
 *  value given where the type has no signature yet, that type. */
const KEY_NAMED = /Property '"?([^"']+)"?' is missing in type|and ''([^']+)'' does not exist in type/;
const NO_SIGNATURE = /is not assignable to type '(never|undefined)'\.$/;

/** The compiler's errors in each planted copy, as `TS<code> in <the declaration it stands in>: <the slug it names, or
 *  the type with no signature>` (the declaration alone, for an error of another kind). Each copy is a program of its
 *  own, whole (its ten registries the program's roots). */
function errorsIn(copies: Record<string, Record<string, string>>): Record<string, string[]> {
  return Object.fromEntries(Object.entries(copies).map(([name, planted]) => [name, errorsInTheCopy(name, planted)]));
}

/** The compiler's options, as tsconfig.json gives them. */
const OPTIONS = ((): ts.CompilerOptions => {
  const config = ts.getParsedCommandLineOfConfigFile(
    path.join(ROOT, 'tsconfig.json'),
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic: (d) => {
        throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n'));
      },
    },
  );
  if (!config) throw new Error('tsconfig.json could not be read');
  return config.options;
})();
/** The copy as it is, written once: every file of it (COPIED and BESIDE), in a folder of its own. */
const THE_COPY = path.join(tmp, 'the-copy');
for (const file of [...COPIED, ...BESIDE]) {
  fs.mkdirSync(path.dirname(path.join(THE_COPY, file)), { recursive: true });
  fs.writeFileSync(path.join(THE_COPY, file), read(file));
}
/** The syntax trees read so far, by file name and text: a file a copy leaves as it is is parsed once, and a planted
 *  file's tree is its own text's. */
const theSyntaxTrees = new Map<string, ts.SourceFile[]>();
/** The last copy's program, which the next is built from: TypeScript checks again each file a copy changes and each
 *  file that reads what changed (its own and the last copy's plants), and keeps the rest's errors. */
let theLastProgram: ts.SemanticDiagnosticsBuilderProgram | undefined;

/** One copy's errors: the copy as it is with the planted texts read in place of those files'. */
function errorsInTheCopy(name: string, planted: Record<string, string>): string[] {
  const texts = new Map(Object.entries(planted).map(([file, text]) => [path.join(THE_COPY, file), text]));
  const host = ts.createIncrementalCompilerHost(OPTIONS, {
    ...ts.sys,
    readFile: (fileName, encoding) => texts.get(path.resolve(fileName)) ?? ts.sys.readFile(fileName, encoding),
  });
  const readTheFile = host.getSourceFile.bind(host);
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    const text = host.readFile(fileName);
    const known = theSyntaxTrees.get(fileName)?.find((tree) => tree.text === text);
    if (known) return known;
    const tree = readTheFile(fileName, languageVersion, onError, shouldCreateNewSourceFile);
    if (tree) theSyntaxTrees.set(fileName, [...(theSyntaxTrees.get(fileName) ?? []), tree]);
    return tree;
  };
  const program = ts.createSemanticDiagnosticsBuilderProgram(
    [
      REGISTRY,
      ITEMS_REGISTRY,
      SPELLS_REGISTRY,
      DISCOVERIES_REGISTRY,
      PERKS_REGISTRY,
      ABILITIES_REGISTRY,
      ECONOMY_REGISTRY,
      MINOR_TITLES_REGISTRY,
      IMPERIAL_TITLES_REGISTRY,
      RACE_GIFTS_REGISTRY,
    ].map((file) => path.join(THE_COPY, file)),
    OPTIONS,
    host,
    theLastProgram,
  );
  theLastProgram = program;
  // Every file's errors at once: asked for the whole program, the builder checks again each file the change reaches
  // before it gives any. (Asked for one file first, it gives that file's errors from the last copy.)
  const semantic = program.getSemanticDiagnostics();
  const errors = COPIED.flatMap((file) => {
    const source = program.getSourceFile(path.join(THE_COPY, file));
    if (!source) throw new Error(`${file} of the copy "${name}" is not in the program`);
    const text = source.getFullText();
    return [
      ...program.getSyntacticDiagnostics(source),
      ...semantic.filter((d) => d.file?.fileName === source.fileName),
    ].map((d) => {
      const declaration = [
        ...text.slice(0, text.indexOf('\n', d.start ?? 0)).matchAll(/^(?:export )?const (\w+)/gm),
      ].at(-1)?.[1];
      const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      const key = KEY_NAMED.exec(message);
      const named = key?.[1] ?? key?.[2] ?? NO_SIGNATURE.exec(message.split('\n')[0] ?? '')?.[1];
      return `TS${String(d.code)} in ${path.basename(file)}, ${declaration ?? '(top)'}${named ? ': ' + named : ''}`;
    });
  });
  return errors.sort();
}

/** Each registry's planted copies, by name from PLANTS: each copy in one registry's test, once. */
const THE_COPIES_OF_EACH_REGISTRY = {
  units: [
    'a content row with no entry',
    'an entry with no content row',
    'an effect at a stage with no signature yet',
    'an effect at a hook point with no signature yet',
  ],
  items: ["an item's effect row with no entry", "an item's effect entry with no row"],
  spells: ["a spell's row with no entry", "a spell's entry with no row"],
  discoveries: ["a discovery kind's row with no entry", "a discovery kind's entry with no row"],
  perks: ["a guardian perk kind's row with no entry", "a guardian perk kind's entry with no row"],
  abilities: ["an alignment ability's row with no entry", "an alignment ability's entry with no row"],
  economy: ["an economy's rule's row with no entry", "an economy's rule's entry with no row"],
  minorTitles: ["a minor title's row with no entry", "a minor title's entry with no row"],
  imperialTitles: ["an Imperial Title's slug with no entry", "an Imperial Title's entry with no slug"],
  raceGifts: ["a race gift's row with no entry", "a race gift's entry with no row"],
} as const;
{
  const grouped: readonly string[] = Object.values(THE_COPIES_OF_EACH_REGISTRY).flat();
  const notOnce = Object.keys(PLANTS).filter(
    (name) => name !== 'as they are' && grouped.filter((it) => it === name).length !== 1,
  );
  if (notOnce.length > 0 || grouped.length + 1 !== Object.keys(PLANTS).length)
    throw new Error(`each planted copy is in one registry's test, once: ${notOnce.join(', ')}`);
}

/** The planted copies named, from PLANTS. */
const theCopies = (names: readonly string[]): Record<string, Record<string, string>> =>
  Object.fromEntries(
    names.map((name) => {
      const planted = PLANTS[name];
      if (!planted) throw new Error(`no planted copy is named "${name}"`);
      return [name, planted];
    }),
  );

// The registry's widened view (ENTRIES, which the runners read) fails too wherever its literal does.
const at = (declaration: string) => `${path.basename(REGISTRY)}, ${declaration}`;
const atTheItems = (declaration: string) => `${path.basename(ITEMS_REGISTRY)}, ${declaration}`;
const atTheSpells = (declaration: string) => `${path.basename(SPELLS_REGISTRY)}, ${declaration}`;
const atTheDiscoveries = (declaration: string) => `${path.basename(DISCOVERIES_REGISTRY)}, ${declaration}`;
const atThePerks = (declaration: string) => `${path.basename(PERKS_REGISTRY)}, ${declaration}`;
const atTheAbilities = (declaration: string) => `${path.basename(ABILITIES_REGISTRY)}, ${declaration}`;
const atTheEconomy = (declaration: string) => `${path.basename(ECONOMY_REGISTRY)}, ${declaration}`;
const atTheMinorTitles = (declaration: string) => `${path.basename(MINOR_TITLES_REGISTRY)}, ${declaration}`;
const atTheImperialTitles = (declaration: string) => `${path.basename(IMPERIAL_TITLES_REGISTRY)}, ${declaration}`;
const atTheRaceGifts = (declaration: string) => `${path.basename(RACE_GIFTS_REGISTRY)}, ${declaration}`;

test(
  'the ten registries and their content rows compile as they are, every file of the copy in one program',
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    expect(errorsIn(theCopies(['as they are']))).toEqual({ 'as they are': [] });
  },
);

test(
  "the units' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.units);
    expect(errorsIn(copies)).toEqual({
      'a content row with no entry': [
        `TS1360 in ${at('THE_REGISTRY_OF_UNIT_ABILITIES')}: planted-ability`,
        `TS2741 in ${at('ENTRIES')}: planted-ability`,
      ],
      'an entry with no content row': [`TS2353 in ${at('THE_REGISTRY_OF_UNIT_ABILITIES')}: planted-ability`],
      'an effect at a stage with no signature yet': [
        `TS2322 in ${at('ENTRIES')}`,
        `TS2322 in ${at('THE_REGISTRY_OF_UNIT_ABILITIES')}: undefined`,
      ],
      'an effect at a hook point with no signature yet': [
        `TS2322 in ${at('ENTRIES')}`,
        `TS2322 in ${at('THE_REGISTRY_OF_UNIT_ABILITIES')}: never`,
      ],
    });
  },
);

test(
  "the items' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.items);
    expect(errorsIn(copies)).toEqual({
      "an item's effect row with no entry": [
        `TS1360 in ${atTheItems('THE_REGISTRY_OF_MAGIC_ITEM_EFFECTS')}: planted-effect`,
        `TS2741 in ${atTheItems('ENTRIES')}: planted-effect`,
      ],
      "an item's effect entry with no row": [
        `TS2353 in ${atTheItems('THE_REGISTRY_OF_MAGIC_ITEM_EFFECTS')}: planted-effect`,
      ],
    });
  },
);

test(
  "the spells' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.spells);
    expect(errorsIn(copies)).toEqual({
      "a spell's row with no entry": [
        `TS1360 in ${atTheSpells('THE_REGISTRY_OF_SPELL_EFFECTS')}: planted-spell`,
        `TS2741 in ${atTheSpells('ENTRIES')}: planted-spell`,
      ],
      "a spell's entry with no row": [`TS2353 in ${atTheSpells('THE_REGISTRY_OF_SPELL_EFFECTS')}: planted-spell`],
    });
  },
);

test(
  "the discoveries' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.discoveries);
    expect(errorsIn(copies)).toEqual({
      "a discovery kind's row with no entry": [
        `TS1360 in ${atTheDiscoveries('THE_REGISTRY_OF_DISCOVERY_EFFECTS')}: planted-kind`,
        `TS2741 in ${atTheDiscoveries('ENTRIES')}: planted-kind`,
      ],
      "a discovery kind's entry with no row": [
        `TS2353 in ${atTheDiscoveries('THE_REGISTRY_OF_DISCOVERY_EFFECTS')}: planted-kind`,
      ],
    });
  },
);

test(
  "the guardian perks' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.perks);
    expect(errorsIn(copies)).toEqual({
      "a guardian perk kind's row with no entry": [
        `TS1360 in ${atThePerks('THE_REGISTRY_OF_GUARDIAN_PERKS')}: planted-perk`,
        `TS2741 in ${atThePerks('ENTRIES')}: planted-perk`,
      ],
      "a guardian perk kind's entry with no row": [
        `TS2353 in ${atThePerks('THE_REGISTRY_OF_GUARDIAN_PERKS')}: planted-perk`,
      ],
    });
  },
);

test(
  "the alignment abilities' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.abilities);
    expect(errorsIn(copies)).toEqual({
      "an alignment ability's row with no entry": [
        `TS1360 in ${atTheAbilities('THE_REGISTRY_OF_ALIGNMENT_ABILITIES')}: planted-ability`,
        `TS2741 in ${atTheAbilities('ENTRIES')}: planted-ability`,
      ],
      "an alignment ability's entry with no row": [
        `TS2353 in ${atTheAbilities('THE_REGISTRY_OF_ALIGNMENT_ABILITIES')}: planted-ability`,
      ],
    });
  },
);

test(
  "the economy's registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.economy);
    expect(errorsIn(copies)).toEqual({
      "an economy's rule's row with no entry": [
        `TS1360 in ${atTheEconomy('THE_REGISTRY_OF_THE_ECONOMYS_RULES')}: planted-rule`,
        `TS2741 in ${atTheEconomy('ENTRIES')}: planted-rule`,
      ],
      "an economy's rule's entry with no row": [
        `TS2353 in ${atTheEconomy('THE_REGISTRY_OF_THE_ECONOMYS_RULES')}: planted-rule`,
      ],
    });
  },
);

test(
  "the minor titles' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.minorTitles);
    expect(errorsIn(copies)).toEqual({
      "a minor title's row with no entry": [
        `TS1360 in ${atTheMinorTitles('THE_REGISTRY_OF_THE_MINOR_TITLES_PERKS')}: planted-title`,
        `TS2741 in ${atTheMinorTitles('ENTRIES')}: planted-title`,
      ],
      "a minor title's entry with no row": [
        `TS2353 in ${atTheMinorTitles('THE_REGISTRY_OF_THE_MINOR_TITLES_PERKS')}: planted-title`,
      ],
    });
  },
);

test(
  "the Imperial Titles' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.imperialTitles);
    expect(errorsIn(copies)).toEqual({
      "an Imperial Title's slug with no entry": [
        `TS1360 in ${atTheImperialTitles('THE_REGISTRY_OF_THE_IMPERIAL_TITLES_EFFECTS')}: planted-title`,
        `TS2741 in ${atTheImperialTitles('ENTRIES')}: planted-title`,
      ],
      "an Imperial Title's entry with no slug": [
        `TS2353 in ${atTheImperialTitles('THE_REGISTRY_OF_THE_IMPERIAL_TITLES_EFFECTS')}: planted-title`,
      ],
    });
  },
);

test(
  "the race gifts' registry: each planted copy fails, naming the slug",
  timeLimitForTheWork({ typeScriptPrograms: 1 }),
  () => {
    const copies = theCopies(THE_COPIES_OF_EACH_REGISTRY.raceGifts);
    expect(errorsIn(copies)).toEqual({
      "a race gift's row with no entry": [
        `TS1360 in ${atTheRaceGifts('THE_REGISTRY_OF_THE_RACE_GIFTS')}: planted-gift`,
        `TS2741 in ${atTheRaceGifts('ENTRIES')}: planted-gift`,
      ],
      "a race gift's entry with no row": [
        `TS2353 in ${atTheRaceGifts('THE_REGISTRY_OF_THE_RACE_GIFTS')}: planted-gift`,
      ],
    });
  },
);
