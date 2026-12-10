// A Good realm refuses an Evil realm's alliance (R-275, B-09c2 item 8): "a good realm allies with no evil or undead
// realm", which the matrix's games never show (no bot seeks an alliance its creeds forbid, and no new game holds one),
// staged so it can't miss, and required by every `npm run balance` (run.ts): the ability check
// (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists it as shown by this scenario, by its name.
//
// The scene: four Human realms (alliances need more than three), realm 0 Good, realm 1 Evil, realms 2 and 3 Neutral,
// every realm met by every other, all held by people (no bot's diplomacy). Realms 0 and 1 begin allied, as a game
// saved before the rule may hold them; both send each other a Treat. Every hero rests.
//
// Why it can't miss (src/engine/turn/): as the turn begins, the alliance the creeds forbid ends in peace, with the line
// "an alliance the creeds forbid ends in peace" (before-the-first-phase-…); at the reckoning, the pair at peace, each
// Treat would forge an alliance the creeds forbid, so each is refused, with the line "a realm's Treat for an alliance
// the creeds forbid is refused" to its sender (diplomacy-resolution-…). The matrix's count reads both kinds as the
// rule's use. No die is rolled. The staging throws if realm 0 isn't Good or realm 1 isn't Evil, so a change to the
// creeds shows as "could not stage", never as luck.
import { type Turn } from '../../lib/scenario.ts';
import { THE_TREAT_DECLARATION } from '../../../src/content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { measure, type Scenario, type World } from '../../../tools/balance/scenario.ts';
import type { Stats } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';

/** The figure: the lines of the rule's use, read as the matrix's count reads them, under the base the bots'
 *  statistics give its uses (with no slice: the scenario has one Good realm). */
export const A_GOOD_REALMS_REFUSAL = `${ABILITY_USED}a-good-realm-allies-with-no-evil-or-undead-realm`;

// The figure reads the count's own rule (its lines' kinds), not its countATurn: that reads a vm turn (the lines with
// their facts), and a scenario has only the stored GM log, whose lines keep their kind but not their fact. Every line of
// these kinds names the Good realm: it is in the only pair the creeds forbid.
/** The line kinds the matrix's count reads the rule's use from. */
const THE_KINDS_OF_THE_RULES_USE: ReadonlySet<unknown> = new Set(
  HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED['a-good-realm-allies-with-no-evil-or-undead-realm'].lines.map(
    (l) => l.kind,
  ),
);

/** The world as the staging reads it: each realm's alignment and the realms it has met too. */
interface TheWorld extends World {
  relations: Record<string, string>;
  players: (World['players'][number] & { alignment?: string; _encountered?: number[] })[];
}

const scenario: Scenario = {
  title: 'A Good and an Evil realm allied from an older game: the alliance ends in peace, and each Treat is refused',
  runs: 20,
  figures: [A_GOOD_REALMS_REFUSAL],
  requires: [
    {
      figure: A_GOOD_REALMS_REFUSAL,
      in: 'every run',
      what: "the Good realm's alliance with the Evil realm ends, and their Treats are refused",
    },
  ],
  async play(sc) {
    const turn: Turn<TheWorld, null> = await sc.turn<TheWorld, null>({
      realms: 4,
      seaPct: 10,
      races: ['Human', 'Human', 'Human', 'Human'],
      alignments: ['Good', 'Evil', 'Neutral', 'Neutral'],
      prepare(S) {
        const [good, evil] = [S.players[0], S.players[1]];
        if (good?.alignment !== 'Good' || evil?.alignment !== 'Evil')
          throw new Error(
            `could not stage: realms 0 and 1 are ${String(good?.alignment)} and ${String(evil?.alignment)}, not Good and Evil`,
          );
        S.players.forEach((p, i) => {
          p._encountered = S.players.map((_, j) => j).filter((j) => j !== i);
        });
        S.relations = { ...S.relations, '0-1': 'allied' };
        return null;
      },
      diplomacy: { 0: { 1: THE_TREAT_DECLARATION }, 1: { 0: THE_TREAT_DECLARATION } },
    });
    const stats: Stats = measure(turn);
    stats[A_GOOD_REALMS_REFUSAL] = [turn.log.filter((e) => THE_KINDS_OF_THE_RULES_USE.has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
