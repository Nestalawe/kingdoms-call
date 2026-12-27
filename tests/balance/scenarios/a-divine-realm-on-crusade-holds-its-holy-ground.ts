// A Divine realm on crusade holds its holy ground: Proclaim Crusade, a crusade's ×1.5, Holy defence and End Crusade,
// and its heroes hunt the foe's and fight them, and the dead of its holy ground are laid to rest (the Hounds of God,
// Holy wrath, the Last Rites), which the matrix's games may show in few games or none (the bots crusade first against
// an Evil or Undead realm, where Smite the Unholy's factor is the better and counts alone, R-285; they end a crusade
// only when they can't pay it), staged so they can't miss, and required by every `npm run balance` (run.ts): the
// ability check (the-check-that-every-alignment-ability-is-used-in-some-game.ts) lists each as shown by this scenario,
// by its name.
//
// The scene: two Human realms at war, realm 0 Neutral, realm 1 Divine, no discoveries. Realm 1's king proclaims a
// crusade against realm 0 in Spring and ends it in Autumn. Realm 1 has 8 more heroes, each with 4 Veteran Heavy
// Infantry, no items, Melee 1, Tactical 1 and the duel stance "refuse", each on a province of its realm it has
// consecrated; beside each stands a hero of realm 0 with the same, who marches on him in Summer. 4 more heroes of realm
// 1, unarmed, each stand with an unarmed hero of realm 0 in a province of realm 1's, and Encounter him in Summer. No
// province of a pair is beside another pair's, so each fight is its own.
//
// Why it can't miss: no die decides any of the four. The king's two orders are taken whenever the turn reads them (he
// is Divine and the king, at war with the realm named, his treasury above the price). Every fight in Summer is a
// defence of a consecrated province of a Divine realm against the realm it crusades against: the defender's host
// fights at Holy defence's ×1.5 and at the crusade's ×1.5 (a Neutral realm is smitten by none), each with its line;
// every hunt in Summer is a Divine hero's of a hero of the realm crusaded against, his Spy 5 to the quarry's 0, so the
// catch is certain (70% + 25% + the Hounds of God's 10%, held to 100%), and a fight that opens in holy wrath.
// The staging throws if realm 1 isn't Divine, if either order is refused, or if any fight isn't fought in Summer, so a
// change to the rules shows as "could not stage", never as luck.
import { order, plan, type Turn } from '../../lib/scenario.ts';
import {
  atWar,
  companies,
  measure,
  own,
  place,
  type Hero,
  type Province,
  type Scenario,
  type World,
} from '../../../tools/balance/scenario.ts';
import type { Stats, TelemetryRow } from '../../../tools/the-seeded-games-their-setup-and-their-figures/stats.ts';
import { ABILITY_USED } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-bots-statistics-by-realm-summed-by-alignment-and-race.ts';
import { HOW_EACH_ALIGNMENT_ABILITYS_USE_IS_COUNTED as HOW } from '../../../tools/the-seeded-games-their-setup-and-their-figures/the-count-of-each-alignment-abilitys-use-by-its-key.ts';
import { THE_ALIGNMENT_ORDERS } from '../../../src/content/alignment-abilities-their-keys-names-numbers-and-words.ts';

/** The figures: each ability's uses, read as the matrix's count reads them (its lines' kinds: the scenario has one
 *  Divine realm, and only it defends), under the base the bots' statistics give its uses. */
export const THE_FIGURES = {
  'proclaim-crusade': `${ABILITY_USED}proclaim-crusade`,
  'a-divine-realms-hosts-on-crusade': `${ABILITY_USED}a-divine-realms-hosts-on-crusade`,
  'holy-defence': `${ABILITY_USED}holy-defence`,
  'end-crusade': `${ABILITY_USED}end-crusade`,
  'hounds-of-god': `${ABILITY_USED}hounds-of-god`,
  'holy-wrath': `${ABILITY_USED}holy-wrath`,
  'the-last-rites': `${ABILITY_USED}the-last-rites`,
} as const;

// The kinds of each one's lines, from the count's own rule (a scenario has only the stored GM log, whose lines keep
// their kind but not their fact).
const THE_KINDS: Readonly<Record<keyof typeof THE_FIGURES, ReadonlySet<unknown>>> = {
  'proclaim-crusade': new Set(HOW['proclaim-crusade'].takesEffectIn.map((l) => l.kind)),
  'a-divine-realms-hosts-on-crusade': new Set(HOW['a-divine-realms-hosts-on-crusade'].lines.map((l) => l.kind)),
  'holy-defence': new Set(HOW['holy-defence'].lines.map((l) => l.kind)),
  'end-crusade': new Set(HOW['end-crusade'].takesEffectIn.map((l) => l.kind)),
  'hounds-of-god': new Set(HOW['hounds-of-god'].lines.map((l) => l.kind)),
  'holy-wrath': new Set([HOW['holy-wrath'].kind]),
  'the-last-rites': new Set(HOW['the-last-rites'].lines.map((l) => l.kind)),
};

const FIGHTS = 8;
const HUNTS = 4;
const SUMMER = 1;

/** The world as the staging reads it: each realm's alignment, treasury and holy ground too. */
interface TheWorld extends World {
  players: (World['players'][number] & {
    alignment?: string;
    gold?: number;
    consecratedProvIds?: number[];
    _goldCollectedAtTheLastEarlyWinter?: number;
  })[];
}

interface Staged {
  king: Hero;
  fights: { attacker: Hero; field: Province }[];
  hunts: { hunter: Hero; quarry: Hero }[];
}

/** The staging's own checks: a battle in each fight's province in Summer, and neither of the king's orders refused. */
function checkTheStaging(turn: Turn<TheWorld, Staged>): void {
  const fought = new Set(
    (turn.events as TelemetryRow[]).flatMap((r) =>
      r.outcomes.battles.list.filter((b) => b.ph === SUMMER).map((b) => b.prov),
    ),
  );
  const missed = turn.extra.fights.filter((f) => !fought.has(f.field.id)).length;
  if (missed > 0)
    throw new Error(`could not stage: ${String(missed)} of the ${String(FIGHTS)} fights were not fought in Summer`);
  for (const key of ['proclaim-crusade', 'end-crusade'] as const)
    if (!turn.log.some((e) => THE_KINDS[key].has(e['kind'])))
      throw new Error(`could not stage: the king's ${THE_ALIGNMENT_ORDERS[key].name} was refused`);
}

const scenario: Scenario = {
  title: 'A Divine realm on crusade holds its consecrated ground on 8 fronts, then ends its crusade',
  runs: 20,
  figures: Object.values(THE_FIGURES),
  requires: [
    { figure: THE_FIGURES['proclaim-crusade'], in: 'every run', what: 'the Divine king proclaims a crusade' },
    { figure: THE_FIGURES['a-divine-realms-hosts-on-crusade'], in: 'every run', what: 'its hosts fight on crusade' },
    { figure: THE_FIGURES['holy-defence'], in: 'every run', what: 'its hosts defend holy ground' },
    { figure: THE_FIGURES['end-crusade'], in: 'every run', what: 'the Divine king ends the crusade' },
    { figure: THE_FIGURES['hounds-of-god'], in: 'every run', what: 'its heroes run the foe’s heroes down' },
    { figure: THE_FIGURES['holy-wrath'], in: 'every run', what: 'its heroes fight the foe’s in holy wrath' },
    { figure: THE_FIGURES['the-last-rites'], in: 'every run', what: 'the dead of its holy ground leave no grave' },
  ],
  async play(sc) {
    const turn = await sc.turn<TheWorld, Staged>({
      realms: 2,
      cols: 24,
      rows: 24,
      seaPct: 10,
      races: ['Human', 'Human'],
      alignments: ['Neutral', 'Divine'],
      prepare(S, W) {
        atWar(S, 0, 1);
        const [attackers, defenders] = [S.players[0], S.players[1]];
        if (!attackers || !defenders) throw new Error('could not stage: the world has fewer than two realms');
        if (defenders.alignment !== 'Divine')
          throw new Error(`could not stage: realm 1 is ${String(defenders.alignment)}, not Divine`);
        attackers.discoveries = [];
        defenders.discoveries = [];
        defenders.gold = 100;
        defenders._goldCollectedAtTheLastEarlyWinter = 40;
        const around = (p: Province) =>
          (W.getNeighborsP(p, S.world.cols, S.world.rows, S.world.provinces) as (Province | null)[]).filter(
            (q): q is Province => q != null && q.id !== p.id,
          );
        // The pairs: land side by side, no province of one beside another's.
        const taken = new Set<number>();
        const pairs: [start: Province, field: Province][] = [];
        for (const p of S.world.provinces) {
          if (pairs.length === FIGHTS + HUNTS) break;
          if (p.terrain === 'sea' || taken.has(p.id)) continue;
          const q = around(p).find((n) => n.terrain !== 'sea' && !taken.has(n.id));
          if (!q) continue;
          pairs.push([p, q]);
          for (const r of [p, q, ...around(p), ...around(q)]) taken.add(r.id);
        }
        if (pairs.length < FIGHTS + HUNTS)
          throw new Error(`could not stage: only ${String(pairs.length)} pairs of land provinces apart from the rest`);
        // Everyone else unarmed: no other host can join a fight or start one.
        for (const c of S.characters) if (c.player != null) c.armies = [];
        const king = S.characters.find((c) => c.alive && c.player === 1 && c.isKing);
        if (!king) throw new Error('could not stage: realm 1 has no king');
        let nextId = Math.max(...S.characters.map((c) => c.id)) + 1;
        /** `n` heroes of realm `pi` who aren't its king: its own, then copies of the first. */
        const heroesOf = (pi: number, n: number): Hero[] => {
          const own = S.characters.filter((c) => c.alive && c.player === pi && !c.isKing);
          const model = own[0];
          if (!model) throw new Error(`could not stage: realm ${String(pi)} has no hero but its king`);
          const copies = Array.from({ length: Math.max(0, n - own.length) }, (_, i) => {
            const copy: Hero = { ...structuredClone(model), id: nextId++, name: `${model.name} ${String(i + 2)}` };
            S.characters.push(copy);
            return copy;
          });
          return [...own, ...copies].slice(0, n);
        };
        const [theirs, ours] = [heroesOf(0, FIGHTS + HUNTS), heroesOf(1, FIGHTS + HUNTS)];
        const fights = pairs.slice(0, FIGHTS).map(([start, field], i) => {
          const attacker = theirs[i];
          const defender = ours[i];
          if (!attacker || !defender) throw new Error('could not stage: too few heroes');
          own(S, start, 0);
          own(S, field, 1);
          place(S, attacker, start);
          place(S, defender, field);
          for (const h of [attacker, defender]) {
            h.items = [];
            h.skills = { melee: 1, tactical: 1 };
            h.encounterPlan = { tactics: [], duelStance: 'refuse' };
            h.armies = companies('Shieldwall Levies', 'Veteran', 4, 'Human');
          }
          return { attacker, field };
        });
        defenders.consecratedProvIds = fights.map((f) => f.field.id);
        const hunts = pairs.slice(FIGHTS).map(([, field], i) => {
          const quarry = theirs[FIGHTS + i];
          const hunter = ours[FIGHTS + i];
          if (!quarry || !hunter) throw new Error('could not stage: too few heroes');
          own(S, field, 1);
          for (const h of [quarry, hunter]) {
            place(S, h, field);
            h.items = [];
            h.skills = { melee: 1, spy: h === hunter ? 5 : 0 };
            h.armies = [];
          }
          return { hunter, quarry };
        });
        return { king, fights, hunts };
      },
      orders: (_S, x) => ({
        [x.king.id]: plan(
          order(THE_ALIGNMENT_ORDERS['proclaim-crusade'].key, 0),
          order('rest'),
          order(THE_ALIGNMENT_ORDERS['end-crusade'].key, 0),
        ),
        ...Object.fromEntries(
          x.fights.map((f) => [f.attacker.id, plan(order('rest'), order('move', f.field.id))] as const),
        ),
        ...Object.fromEntries(
          x.hunts.map((h) => [h.hunter.id, plan(order('rest'), order('encounter', h.quarry.id))] as const),
        ),
      }),
    });
    checkTheStaging(turn);
    const stats: Stats = measure(turn);
    for (const key of Object.keys(THE_FIGURES) as (keyof typeof THE_FIGURES)[])
      stats[THE_FIGURES[key]] = [turn.log.filter((e) => THE_KINDS[key].has(e['kind'])).length, 1];
    return stats;
  },
};
export default scenario;
