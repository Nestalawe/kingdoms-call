// A crusade's hunt: a Divine realm's hero, crusading against the realm his quarry serves, Encounters him in the province
// they share, both unarmed, without items and of the same skills (Spy 0, Melee 4), and fights him once he corners him.
// It measures what the Hounds of God and Holy wrath (R-542) are worth together: how often the quarry is cornered, and
// what the fight that follows costs in heroes. The bots seldom hunt so, and the matrix's games show it in few or none.
// By the rule the hunter's chance is 70% + 10% a season, until the roll succeeds; every roll counts as a case.
import { order, plan } from '../../lib/scenario.ts';
import { atWar, heroOf, measure, own, place, type Scenario, type World } from '../../../tools/balance/scenario.ts';

/** The hunter's realm's creed, and the quarry's. */
const CREEDS: readonly [string, string] = ['Divine', 'Evil'];
const SKILLS = { melee: 4, spy: 0 };

/** The world as the staging reads it: each realm's crusades too. */
interface TheWorld extends World {
  turn: number;
  players: (World['players'][number] & { alignment?: string; crusades?: { against: number; since: number }[] })[];
}

const scenario: Scenario = {
  title: 'A crusading Divine hero hunts and fights a hero of the realm he crusades against, both of the same skills',
  runs: 400,
  figures: ['chases: caught', 'heroes: deaths'],
  async play(sc) {
    const turn = await sc.turn<TheWorld, { hunter: number; quarry: number }>({
      realms: 2,
      seaPct: 10,
      alignments: [...CREEDS],
      prepare(S, W) {
        atWar(S, 0, 1);
        const crusaders = S.players[0];
        if (crusaders?.alignment !== CREEDS[0]) throw new Error('could not stage: realm 0 is not Divine');
        crusaders.crusades = [{ against: 1, since: S.turn }];
        const ground = S.world.provinces.find((p) => p.terrain !== 'sea' && p.owner == null);
        if (!ground) throw new Error('could not stage: no land province without an owner');
        own(S, ground, 0);
        const [hunter, quarry] = [heroOf(S, 0), heroOf(S, 1)];
        for (const [c, creed] of [
          [hunter, CREEDS[0]],
          [quarry, CREEDS[1]],
        ] as const) {
          place(S, c, ground);
          c.items = [];
          c.armies = [];
          c.skills = { ...SKILLS };
          const counts = W.effSkillOf(c, 'spy', S.characters, creed);
          if (counts !== 0) throw new Error(`could not stage: Spy 0 counts as ${String(counts)}`);
        }
        return { hunter: hunter.id, quarry: quarry.id };
      },
      orders: (_S, x) => ({ [x.hunter]: plan(order('encounter', x.quarry)) }),
    });
    return measure(turn);
  },
};
export default scenario;
