// The recruit, hire and realm's works orders' cases (plan P1-08j3): Recruit Armies, Hire Hero, the orders of a realm's
// creed (Consecrate, Broker, and the removed Awaken the Wild, Call from the Pit and Call to Arms; Harvest the Field's
// refusal is order-dispatch-cases.ts's) and
// three masteries (Awaken Grove, Wild Calling, Grand Design), staged on the middle of a bot world
// (either board: lib/the-board-a-case-is-staged-on-either-way.ts), each with what must be true after it in game terms.
// scenario/recruit-hire-and-realm-works-orders-in-a-whole-turn.test.ts plays each through a whole turn (resolveTurn);
// unit/recruit-hire-and-realm-works-orders-called-directly.test.ts calls each order's own function on them, one phase at
// a time. A case stages its world and the hero's five orders; after them, it reads what it needs from the world and the
// log (`got`) beside what must be so (`want`), and the test compares the two. Every outcome is certain: no case leans on
// the dice (a recruit's grade is Average unless a discovery or a Wonder says otherwise, and none is staged; a Wild
// Calling over thirty beasts for a druid with room for one more finds its one but for a chance in a billion).
import {
  hero,
  must,
  order,
  plan,
  type Board,
  type Character,
  type HeroSpec,
  type Line,
  type Order,
  type Province,
  type Unit,
  type World,
} from './the-board-a-case-is-staged-on-either-way.ts';

export interface Staged {
  /** The hero whose orders are played. */
  hero: Character;
  orders: Order[];
  /** Where the hero stands. */
  here: Province;
  /** Another province the case needs (a comrade's, a province called to arms, one spied on). */
  there?: Province;
  /** Another hero the case needs (the one hired, a comrade, a rival commander). */
  other?: Character;
  /** Orders the realm wrote for the hero it means to hire (`other`), from the phase after the hire. */
  written?: Order[];
  /** The orders of `other`, a hero of the realm already, played beside the hero's (a whole turn only). */
  otherOrders?: Order[];
}
export interface Outcome {
  world: World;
  /** The hero's own lines in the log. */
  lines: Line[];
  /** Every line in the log. */
  all: Line[];
  /** The turn the orders were played in. */
  turn: number;
}
export interface RecruitHireAndWorksOrderCase {
  name: string;
  /** Plays only in a whole turn: processOrder refuses the order before the order's own function runs (a mastery once
   *  a turn), or the rule reaches to the turn's end. */
  wholeTurnOnly?: boolean;
  stage(b: Board): Staged;
  /** What the case found after the orders, and what it should have found: the same keys. */
  check(o: Outcome, s: Staged): { got: Record<string, unknown>; want: Record<string, unknown> };
}

/** `n` companies of `type` of `quality` (a real tier: Green, Average, Veteran, Crack, Elite). */
export const companies = (n: number, type = 'Men-at-Arms', quality = 'Average', race = 'Human'): Unit[] =>
  Array.from({ length: n }, (_, k) => ({ type, quality, race, unitName: `${type} c${String(k)}` }));

const text = (ls: Line[]) => ls.map((l) => l.text).join('\n');
/** Whether the hero's lines say `what` (a string, or a pattern). */
const says = (o: Outcome, what: string | RegExp) =>
  typeof what === 'string' ? text(o.lines).includes(what) : what.test(text(o.lines));
/** Whether `c`'s own lines say `what`. */
const saysOf = (o: Outcome, c: Character, what: string) => text(o.all.filter((l) => l.charId === c.id)).includes(what);
const province = (o: Outcome, p: Province) => must(o.world.world.provinces[p.id], 'province ' + p.name);
const char = (o: Outcome, c: Character) =>
  must(
    o.world.characters.find((x) => x.id === c.id),
    'hero ' + c.name,
  );
const realmOf = (o: Outcome, i: number) => must(o.world.players[i], 'realm ' + String(i));
const units = (us: Unit[] | undefined) => (us ?? []).map((u) => `${u.quality} ${u.type}`);
const led = (o: Outcome, c: Character) => units(char(o, c).armies);
/** The companies `c` leads after the orders, each with whether it carries the League's mark (B-09k's Condottieri). */
const marks = (o: Outcome, c: Character) =>
  char(o, c).armies.map((u) => `${u.quality} ${u.type}: ${u['hiredByTheLeague'] === true ? 'marked' : 'none'}`);
/** The kinds of company in `p`'s garrison. Not their grades: a garrison may be drilled a grade up at the turn's end
 *  (a die decides), so the tests called directly check the grades. */
const garrison = (o: Outcome, p: Province) => province(o, p).garrisonArmies.map((u) => u.type);
const ring1 = (b: Board, i: number) => must(b.ring1[i], 'a neighbour of the middle');
const ring2 = (b: Board, i: number) => must(b.ring2[i], 'a province two away');
const realm = (b: Board, i = 0) => must(b.G.players[i], 'realm ' + String(i));
const skilled = (skills: Record<string, number>) => ({ melee: 2, tactical: 2, march: 1, spy: 0, ...skills });
/** A hero of realm 0 standing in the middle, at full health. His maximum HP is the turn's own reckoning of it (15 to
 *  start, and what he has earned), so the turn keeps it as staged. */
const at = (b: Board, extra: Partial<HeroSpec> = {}) => {
  const h = hero(b, { player: 0, at: b.X, ...extra });
  h['hpEarned'] = Math.max(0, h.maxHp - 15);
  return h;
};
/** The king of realm 0, in the middle. */
const king = (b: Board, extra: Partial<HeroSpec> = {}) => at(b, { king: true, ...extra });
/** Realm `i` of the creed `alignment`. */
const creed = (b: Board, alignment: string, i = 0) => {
  realm(b, i)['alignment'] = alignment;
};
/** Land of `race` folk, raising `armyTypes`. */
const settled = (
  p: Province,
  race = 'Human',
  armyTypes = ['Shieldwall Levies', 'Yeoman Longbows', 'Human Garrison'],
) => {
  p['race'] = race;
  p['armyTypes'] = armyTypes;
};
/** Realm 0 holds `p`, a settled province. */
const holds = (b: Board, p: Province, armyTypes?: string[]) => {
  settled(p, 'Human', armyTypes);
  b.own(p, 0);
};
/** A wandering hero of `alignment` (and `race`) in `where`, of the skills given: his wage is his creed's distance from
 *  the hirer's, and his skills' worth (melee 2, tactical 2, march 1: one gold more). */
const wanderer = (
  b: Board,
  where: Province,
  {
    alignment = 'Divine',
    race = 'Human',
    skills = skilled({}),
  }: { alignment?: string; race?: string; skills?: Record<string, number> } = {},
) => {
  const w = hero(b, { player: null, at: where, skills });
  w.name = `Wanderer ${String(w.id)} (wandering)`;
  w['alignment'] = alignment;
  w['race'] = race;
  w['hpEarned'] = Math.max(0, w.maxHp - 15);
  return w;
};
/** A mercenary band roaming `where`. */
const band = (b: Board, where: Province, type = 'Free Lances', quality = 'Veteran') => {
  const m = { id: 'merc_test', type, quality, race: 'Human', unitName: 'Test Company', location: where.id };
  must(b.G.mercenaries, 'the mercenaries').push(m);
  return m;
};
/** Nobody has seen `p`: the board leaves what the realms saw of the world as it was dealt. */
const unseen = (p: Province) => {
  p.visitedBy = [];
  p['exploredBy'] = {};
};
const treasury = (o: Outcome, gold: number) => says(o, `Treasury: ${String(gold)}g remaining.`);

export const RECRUIT_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Recruit Armies: companies the province raises are paid for and join the recruiter, Average',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|1,Yeoman Longbows|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          told: says(o, `recruits 1× Shieldwall Levies, 1× Yeoman Longbows in ${here.name}. Cost: 4g.`),
          paid: treasury(o, 16),
        },
        want: { led: ['Average Shieldwall Levies', 'Average Yeoman Longbows'], told: true, paid: true },
      };
    },
  },
  {
    name: 'Recruit Armies: an order naming nothing raises one company of Shieldwall Levies',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit')) };
    },
    check(o, { hero: h }) {
      return {
        got: { led: led(o, h), paid: treasury(o, 18) },
        want: { led: ['Average Shieldwall Levies'], paid: true },
      };
    },
  },
  {
    name: 'Recruit Armies: one company of a kind a season outside the founder’s home, and a second order is blocked',
    stage(b) {
      holds(b, b.X);
      return {
        hero: at(b),
        here: b.X,
        orders: plan(order('recruit', 'Shieldwall Levies|3'), order('recruit', 'Shieldwall Levies|1')),
      };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          paid: treasury(o, 18),
          blocked: says(
            o,
            `recruitment in ${here.name} was entirely blocked: Shieldwall Levies (already recruited this turn).`,
          ),
        },
        want: { led: ['Average Shieldwall Levies'], paid: true, blocked: true },
      };
    },
  },
  {
    name: 'Recruit Armies: two of a kind a season in the founder’s own home province',
    stage(b) {
      holds(b, b.X);
      realm(b)['homeProvinceId'] = b.X.id;
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|3')) };
    },
    check(o, { hero: h }) {
      return {
        got: { led: led(o, h), paid: treasury(o, 16) },
        want: { led: ['Average Shieldwall Levies', 'Average Shieldwall Levies'], paid: true },
      };
    },
  },
  {
    name: 'Recruit Armies: refused on ground the realm does not hold',
    stage(b) {
      settled(b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          refused: says(o, `cannot recruit in ${here.name} — you must control the province to raise troops there.`),
        },
        want: { led: [], refused: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a company the province does not raise is blocked, the rest raised',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Elven Bowmen|1,Shieldwall Levies|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          blocked: says(
            o,
            `Cost: 2g. Treasury: 18g remaining. (Blocked: Elven Bowmen (not raised in ${here.name} — that unit isn't available here).)`,
          ),
        },
        want: { led: ['Average Shieldwall Levies'], blocked: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a treasury too poor for the companies raises none and pays nothing',
    stage(b) {
      holds(b, b.X);
      realm(b)['gold'] = 1;
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          blocked: says(
            o,
            `recruitment in ${here.name} was entirely blocked: Shieldwall Levies (insufficient gold: need 2g more).`,
          ),
        },
        want: { led: [], blocked: true },
      };
    },
  },
  {
    name: 'Recruit Armies: mustered into the garrison when the order says so',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|1,to:garrison')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          garrison: garrison(o, here),
          told: says(o, `(mustered directly into the garrison of ${here.name}). Cost: 2g.`),
        },
        want: { led: [], garrison: ['Shieldwall Levies'], told: true },
      };
    },
  },
  {
    name: 'Recruit Armies: garrison companies always muster into the garrison, two a season',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Human Garrison|3')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          garrison: garrison(o, here),
          told: says(o, `; 2 garrison units muster straight into the garrison of ${here.name}. Cost: 2g.`),
        },
        want: { led: [], garrison: ['Human Garrison', 'Human Garrison'], told: true },
      };
    },
  },
  {
    name: 'Recruit Armies: mustered under a comrade’s banner, and the comrade is told',
    stage(b) {
      holds(b, b.X);
      const other = at(b);
      return {
        hero: at(b),
        other,
        here: b.X,
        orders: plan(order('recruit', `Shieldwall Levies|1,to:${String(other.id)}`)),
      };
    },
    check(o, { hero: h, other, here }) {
      const w = must(other, 'the comrade');
      return {
        got: {
          led: [led(o, h), led(o, w)],
          told: says(o, `(mustered under ${w.name}'s banner)`),
          comrade: saysOf(
            o,
            w,
            `⚔ 1× Shieldwall Levies muster to ${w.name}'s banner in ${here.name}, raised by ${h.name}.`,
          ),
        },
        want: { led: [[], ['Average Shieldwall Levies']], told: true, comrade: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a comrade who is not here leaves the companies with the recruiter',
    stage(b) {
      holds(b, b.X);
      const other = hero(b, { player: 0, at: ring1(b, 0) });
      return {
        hero: at(b),
        other,
        here: b.X,
        orders: plan(order('recruit', `Shieldwall Levies|1,to:${String(other.id)}`)),
      };
    },
    check(o, { hero: h, other }) {
      return {
        got: {
          led: [led(o, h), led(o, must(other, 'the comrade'))],
          told: says(o, '(chosen recipient is not here — troops join the recruiter)'),
        },
        want: { led: [['Average Shieldwall Levies'], []], told: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a beast raised for a column that leads all the beasts its Druid allows musters into the garrison',
    stage(b) {
      holds(b, b.X, ['Great Bears']);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Great Bears|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          garrison: garrison(o, here),
          told:
            says(o, `🐾 ${h.name} can lead only 0 Creature or Monster units (Druid 0): `) &&
            says(o, `(Great Bears) musters into the garrison of ${here.name} instead.`),
        },
        want: { led: [], garrison: ['Great Bears'], told: true },
      };
    },
  },
  {
    // kept from tests/beast-command.test.js (plan P1-14f), beside the case above: a Druid-1 king of an Evil crown,
    // leading three trolls already (his Druid and Beast-masters' 2 more: B-09f, R-304), raises another in a troll
    // province of his own
    name: 'Recruit Armies: a Druid-1 Evil king already leading three trolls raises another, which musters into the garrison, and the realm reads why (item 24, Beast-masters)',
    stage(b) {
      holds(b, b.X, ['Cave Trolls']);
      b.X['race'] = 'Primal:Cave Troll';
      creed(b, 'Evil');
      realm(b)['gold'] = 200;
      const h = king(b, { skills: skilled({ druid: 1 }) });
      h.armies = [1, 2, 3].map((n) => ({
        type: 'Cave Trolls',
        quality: 'Average',
        race: 'Primal',
        unitName: `the King's Trolls ${String(n)}`,
      }));
      return { hero: h, here: b.X, orders: plan(order('recruit', 'Cave Trolls|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          garrison: garrison(o, here),
          told: says(o, 'can lead only 3 Creature or Monster units (Druid 1, Beast-masters +2)'),
        },
        want: {
          led: ['Average Cave Trolls', 'Average Cave Trolls', 'Average Cave Trolls'],
          garrison: ['Cave Trolls'],
          told: true,
        },
      };
    },
  },
  {
    // kept from tests/goblins-two-a-turn.test.js (plan P1-14f; R-096): in an Orcish province of the realm's, not its
    // founder's home, three Goblin Hordes and two Orc Berserkers ordered in Spring, and a fourth horde in Early Summer.
    // The order form's figure for the same province is unit/the-order-form-offers-two-goblin-hordes-a-turn-….
    name: 'Recruit Armies: Goblin Hordes come two a turn and a third is refused in a later season; Orc Berserkers one (R-096)',
    stage(b) {
      holds(b, b.X, ['Goblin Horde', 'Orc Berserkers', 'Orc Garrison']);
      b.X['race'] = 'Orcish';
      realm(b)['gold'] = 200;
      return {
        hero: at(b),
        here: b.X,
        orders: plan(order('recruit', 'Goblin Horde|3,Orc Berserkers|2'), order('recruit', 'Goblin Horde|1')),
      };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h).sort(),
          raised: says(o, `recruits 2× Goblin Horde, 1× Orc Berserkers in ${here.name}`),
          blocked: says(o, 'entirely blocked: Goblin Horde (already recruited this turn)'),
        },
        want: {
          led: ['Average Goblin Horde', 'Average Goblin Horde', 'Average Orc Berserkers'],
          raised: true,
          blocked: true,
        },
      };
    },
  },
  {
    name: 'Recruit Armies: a Druid of 6 or more raises beasts at half price',
    stage(b) {
      holds(b, b.X, ['Great Bears']);
      return {
        hero: at(b, { skills: skilled({ druid: 6 }) }),
        here: b.X,
        orders: plan(order('recruit', 'Great Bears|1')),
      };
    },
    check(o, { hero: h }) {
      return {
        got: { led: led(o, h), told: says(o, 'recruits 1× Great Bears'), paid: treasury(o, 18) },
        want: { led: ['Average Great Bears'], told: true, paid: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a beast of the deep is called up only in a sea province',
    stage(b) {
      holds(b, b.X, ['Great Turtles', 'Shieldwall Levies']);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Great Turtles|1')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          blocked: says(
            o,
            `recruitment in ${here.name} was entirely blocked: Great Turtles (can only be summoned in a sea province).`,
          ),
        },
        want: { led: [], blocked: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a mercenary band roaming here is hired, even on ground the realm does not hold',
    stage(b) {
      settled(b.X);
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          gone: !(o.world.mercenaries ?? []).some((m) => m.id === 'merc_test'),
          told: says(o, `${h.name} hires mercenary band Test Company (Veteran) for 3g.`),
        },
        want: { led: ['Veteran Free Lances'], gone: true, told: true },
      };
    },
  },
  {
    // B-09k item 5 (the League hires best): half the going rate, rounded down, and a quality tier higher
    name: 'Recruit Armies: a Neutral crown hires a band at half price, a tier higher, and the companies named are raised besides',
    stage(b) {
      holds(b, b.X);
      creed(b, 'Neutral');
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test,Yeoman Longbows|1')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          told: says(
            o,
            'hires mercenary band Test Company (Crack) for 1g, at half price and a tier higher (the League hires best).',
          ),
          paid: treasury(o, 17),
        },
        want: { led: ['Crack Free Lances', 'Average Yeoman Longbows'], told: true, paid: true },
      };
    },
  },
  {
    // B-09k item 6 (Condottieri, R-393): the band a Neutral crown hires carries the League's mark for the rest of the
    // game, and the hire line says so; the company raised beside it carries none
    name: 'Recruit Armies: a band a Neutral crown hires carries the League’s mark; the company raised beside it, none',
    stage(b) {
      holds(b, b.X);
      creed(b, 'Neutral');
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test,Yeoman Longbows|1')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          marks: marks(o, h),
          told: says(o, 'It fights for the League as condottieri for the rest of the game.'),
        },
        want: { marks: ['Crack Free Lances: marked', 'Average Yeoman Longbows: none'], told: true },
      };
    },
  },
  {
    // B-09k item 6: a band another crown hires carries no mark
    name: 'Recruit Armies: a band a crown of another creed hires carries no mark of the League',
    stage(b) {
      holds(b, b.X);
      creed(b, 'Divine');
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h }) {
      return {
        got: { marks: marks(o, h), told: says(o, 'condottieri') },
        want: { marks: ['Veteran Free Lances: none'], told: false },
      };
    },
  },
  {
    // B-09k item 5: Green becomes Average; an Elite band stays Elite; each at half its 3g, 1g (a realm of another creed
    // pays in full and keeps the band's tier: the plain hire's case above)
    name: 'Recruit Armies: the League lifts a Green band to Average, and an Elite one stays Elite',
    stage(b) {
      holds(b, b.X);
      creed(b, 'Neutral');
      band(b, b.X, 'Free Lances', 'Green');
      must(b.G.mercenaries, 'the mercenaries').push({
        id: 'merc_elite',
        type: 'Free Lances',
        quality: 'Elite',
        race: 'Human',
        unitName: 'Old Guard',
        location: b.X.id,
      });
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test,merc:merc_elite')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          green: says(o, 'hires mercenary band Test Company (Average) for 1g, at half price and a tier higher'),
          elite: says(o, 'hires mercenary band Old Guard (Elite) for 1g, at half price and a tier higher'),
        },
        want: { led: ['Average Free Lances', 'Elite Free Lances'], green: true, elite: true },
      };
    },
  },
  {
    name: 'Recruit Armies: a band the treasury cannot pay is not hired',
    stage(b) {
      settled(b.X);
      realm(b)['gold'] = 2;
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          told: says(o, `${h.name}: cannot afford Test Company mercenaries (3g).`),
        },
        want: { led: [], told: true },
      };
    },
  },
  {
    // R-216: on ground the realm holds, the order fell to the default, a company of Shieldwall Levies (2g)
    name: 'Recruit Armies: naming only a band the treasury cannot pay raises nothing on ground the realm holds, and spends no gold (R-216)',
    stage(b) {
      holds(b, b.X);
      realm(b)['gold'] = 2;
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          garrison: garrison(o, here),
          told: says(o, `${h.name}: cannot afford Test Company mercenaries (3g).`),
          raised: says(o, 'Shieldwall Levies'),
          // (a Recruit that raises a company ends on the treasury's line; the turn's taxes move the gold itself)
          paid: says(o, 'Treasury:'),
        },
        want: { led: [], garrison: [], told: true, raised: false, paid: false },
      };
    },
  },
  {
    // R-216: the order fell to the default levy, which was then refused on ground the realm does not hold
    name: 'Recruit Armies: naming only a mercenary beast a full column cannot take asks for no levy in its place (R-216)',
    stage(b) {
      settled(b.X);
      band(b, b.X, 'Great Bears');
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          told: says(o, 'the Test Company mercenaries are not hired.'),
          levyRefused: says(o, `${h.name} cannot recruit in`),
        },
        want: { led: [], told: true, levyRefused: false },
      };
    },
  },
  {
    name: 'Recruit Armies: a mercenary beast is not hired into a column already leading all the beasts it may',
    stage(b) {
      settled(b.X);
      band(b, b.X, 'Great Bears');
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          told: says(
            o,
            `🐾 ${h.name} can lead only 0 Creature or Monster units (Druid 0) — the Test Company mercenaries are not hired.`,
          ),
        },
        want: { led: [], told: true },
      };
    },
  },
  {
    // plan P1-11e15: where the realm holds the ground, a full column's mercenary beast is hired, and musters into the
    // garrison as a raised beast does
    name: 'Recruit Armies: a mercenary beast hired on the realm’s own ground by a full column musters into the garrison (item 24)',
    stage(b) {
      holds(b, b.X);
      realm(b)['gold'] = 200;
      band(b, b.X, 'Great Bears');
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          led: led(o, h),
          garrison: garrison(o, here),
          gone: !(o.world.mercenaries ?? []).some((m) => m.id === 'merc_test'),
          told: says(o, '(Great Bears) musters into the garrison of'),
        },
        want: { led: [], garrison: ['Great Bears'], gone: true, told: true },
      };
    },
  },
  {
    // plan P1-11e15: the room counted is the column's the companies join, the comrade's, not the recruiter's
    name: 'Recruit Armies: a mercenary beast mustered under a comrade with room is hired, though the recruiter has none (item 24)',
    stage(b) {
      settled(b.X);
      realm(b)['gold'] = 200;
      band(b, b.X, 'Great Bears');
      const other = at(b, { skills: skilled({ druid: 2 }) });
      return {
        hero: at(b),
        other,
        here: b.X,
        orders: plan(order('recruit', `merc:merc_test,to:${String(other.id)}`)),
      };
    },
    check(o, { hero: h, other }) {
      return {
        got: { led: [led(o, h), led(o, must(other, 'the comrade'))] },
        want: { led: [[], ['Veteran Great Bears']] },
      };
    },
  },
  {
    // plan P1-11e15: as above, for a beast raised on the realm's own ground
    name: 'Recruit Armies: a beast raised under a comrade with room joins his column, though the recruiter has none (item 24)',
    stage(b) {
      holds(b, b.X, ['Great Bears']);
      const other = at(b, { skills: skilled({ druid: 2 }) });
      return {
        hero: at(b),
        other,
        here: b.X,
        orders: plan(order('recruit', `Great Bears|1,to:${String(other.id)}`)),
      };
    },
    check(o, { hero: h, other, here }) {
      return {
        got: { led: [led(o, h), led(o, must(other, 'the comrade'))], garrison: garrison(o, here) },
        want: { led: [[], ['Average Great Bears']], garrison: [] },
      };
    },
  },
  {
    // plan P1-11e15: a garrison company goes straight to the garrison only in a province of the realm's
    name: 'Recruit Armies: a mercenary band of a garrison company hired on ground the realm does not hold joins the column',
    stage(b) {
      settled(b.X);
      realm(b)['gold'] = 200;
      band(b, b.X, 'Human Garrison');
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: { led: led(o, h), garrison: garrison(o, here) },
        want: { led: ['Veteran Human Garrison'], garrison: [] },
      };
    },
  },
  {
    name: 'Recruit Armies: the garrison is not there to muster into on ground the realm does not hold',
    stage(b) {
      settled(b.X);
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test,to:garrison')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: { led: led(o, h), garrison: garrison(o, here) },
        want: { led: ['Veteran Free Lances'], garrison: [] },
      };
    },
  },
  {
    name: 'Recruit Armies: a company named without a count is one',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Yeoman Longbows')) };
    },
    check(o, { hero: h }) {
      return { got: { led: led(o, h), paid: treasury(o, 18) }, want: { led: ['Average Yeoman Longbows'], paid: true } };
    },
  },
  {
    name: 'Recruit Armies: where the companies muster may come in the order’s second list, and is never read as a company',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|1', 'to:garrison')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: { led: led(o, h), garrison: garrison(o, here), blocked: says(o, 'Blocked') },
        want: { led: [], garrison: ['Shieldwall Levies'], blocked: false },
      };
    },
  },
  {
    name: 'Recruit Armies: a mercenary band no longer here is never raised as a company of its own',
    stage(b) {
      holds(b, b.X);
      return {
        hero: at(b),
        here: b.X,
        orders: plan(order('recruit', '', 'merc:merc_gone,Shieldwall Levies|1')),
      };
    },
    check(o, { hero: h }) {
      return {
        got: { led: led(o, h), paid: treasury(o, 18), blocked: says(o, 'Blocked') },
        want: { led: ['Average Shieldwall Levies'], paid: true, blocked: false },
      };
    },
  },
  {
    name: 'Recruit Armies: a band hired on open ground nobody holds takes the province, with no one to stand against it',
    stage(b) {
      settled(b.X);
      band(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('recruit', 'merc:merc_test')) };
    },
    check(o, { here }) {
      return { got: { owner: province(o, here).owner }, want: { owner: 0 } };
    },
  },
];

export const HIRE_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Hire Hero: a wandering hero of the same creed serves for the base rate and his skills’ worth, the premium named',
    stage(b) {
      const other = wanderer(b, b.X);
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: {
          serves: [w.player, w['pay'], w.name.includes('(wandering)')],
          heroes: (realmOf(o, 0)['heroes'] as number[]).includes(w.id),
          told: says(
            o,
            `${w.name} (Human, Divine) agrees to serve ${realmOf(o, 0).name} for 3g/turn (kindred spirits, +1g for proven skill). Skills: Melee 2, Tactical 2, March 1. They may act from Early Summer onwards.`,
          ),
          toldHim: saysOf(o, w, `${w.name} (Human, Divine) agrees to serve`),
        },
        want: { serves: [0, 3, false], heroes: true, told: true, toldHim: true },
      };
    },
  },
  {
    name: 'Hire Hero under Granaries: the confirmation gives his price, then the wage a turn after the cut (R-232)',
    stage(b) {
      must(b.G.players[0], 'realm 0')['discoveries'] = [{ id: 'sd17' }];
      const other = wanderer(b, b.X);
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: {
          pay: w['pay'],
          told: says(o, 'agrees to serve ' + realmOf(o, 0).name + ' for 3g, then 2g a turn (kindred'),
        },
        want: { pay: 3, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: one more gold for every two steps between the creeds',
    stage(b) {
      const other = wanderer(b, b.X, { alignment: 'Evil' });
      return { hero: at(b), other, here: b.X, orders: plan(order('rest'), order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: {
          serves: [w.player, w['pay']],
          told: says(o, 'for 5g/turn (5 steps across the alignment spectrum, +1g for proven skill)'),
          from: says(o, 'They may act from Late Summer onwards.'),
        },
        want: { serves: [0, 5], told: true, from: true },
      };
    },
  },
  {
    name: 'Hire Hero: a hero of the grave will not serve a Divine crown',
    stage(b) {
      const other = wanderer(b, b.X, { alignment: 'Undead' });
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: { player: w.player, told: says(o, `${w.name} (Undead) recoils from`) },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: across the gulf, a hero of the grave tells a Divine crown no creature of the grave will serve it',
    stage(b) {
      creed(b, 'Divine');
      const other = wanderer(b, b.X, { alignment: 'Undead' });
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o) {
      return {
        got: { told: says(o, 'recoils from'), why: says(o, 'no creature of the grave will serve a Divine crown') },
        want: { told: true, why: true },
      };
    },
  },
  {
    name: 'Hire Hero: across the gulf, a Divine hero tells an Undead throne the faithful will never serve it',
    stage(b) {
      creed(b, 'Undead');
      const other = wanderer(b, b.X, { alignment: 'Divine' });
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o) {
      return {
        got: { told: says(o, 'recoils from'), why: says(o, 'the faithful will never serve an Undead throne') },
        want: { told: true, why: true },
      };
    },
  },
  {
    name: 'Hire Hero: Diplomatic Protocols bridge the gulf between Divine and Undead, at 5g',
    stage(b) {
      realm(b)['discoveries'] = [{ id: 'sd31' }];
      const other = wanderer(b, b.X, { alignment: 'Undead', skills: { melee: 1 } });
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return { got: { serves: [w.player, w['pay']] }, want: { serves: [0, 5] } };
    },
  },
  {
    name: 'Hire Hero: no hero of that name is here to hire',
    stage(b) {
      const other = wanderer(b, ring1(b, 0));
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other, here }) {
      return {
        got: {
          player: char(o, must(other, 'the wanderer')).player,
          told: says(o, `tries to hire a hero but none matching that description are available in ${here.name}.`),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: the guardian of a neutral province will not leave his post',
    stage(b) {
      const other = wanderer(b, b.X);
      // a guard leads the province's own troops (one with none is only a wanderer)
      other._isNeutralGuard = true;
      other.armies = companies(2);
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      return {
        got: {
          player: char(o, must(other, 'the guard')).player,
          told: says(o, 'the guardian of a neutral province cannot be hired away'),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: a hero just driven from his home will not serve this turn',
    stage(b) {
      const other = wanderer(b, b.X);
      other['_justDefeated'] = true;
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      return {
        got: {
          player: char(o, must(other, 'the wanderer')).player,
          told: says(o, 'is furious at being driven from their home'),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: a hero released from service this turn hears no offers',
    stage(b) {
      const other = wanderer(b, b.X);
      other['_releasedTurn'] = b.G.turn;
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      return {
        got: {
          player: char(o, must(other, 'the wanderer')).player,
          told: says(o, 'was only just released from service and will hear no offers this turn.'),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: a treasury short of the first wage hires no one',
    stage(b) {
      realm(b)['gold'] = 2;
      const other = wanderer(b, b.X);
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: {
          player: w.player,
          told: says(o, `cannot afford to hire ${w.name} — needs 3g/turn, treasury has only 2g.`),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Hire Hero: Mithril Armour is set aside (R-431), so a dwarf sworn to a Dwarven crown is given no mithril',
    stage(b) {
      realm(b)['race'] = 'Dwarven';
      const other = wanderer(b, b.X, { race: 'Dwarven' });
      return { hero: at(b), other, here: b.X, orders: plan(order('hire', other.id)) };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the dwarf'));
      return {
        got: { player: w.player, mithril: w.items.some((i) => /mithril/i.test(String(i['name']))) },
        want: { player: 0, mithril: false },
      };
    },
  },
  {
    name: 'Hire Hero: the orders written for him land for the phases after he is sworn, and the rest are Defend',
    stage(b) {
      settled(b.X);
      const other = wanderer(b, b.X);
      return {
        hero: at(b),
        other,
        here: b.X,
        orders: plan(order('rest'), order('hire', other.id)),
        written: [order('explore'), order('explore'), order('explore'), order('defend'), order('rest')],
      };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: {
          player: w.player,
          told: saysOf(
            o,
            w,
            `${w.name} takes up the orders ${realmOf(o, 0).name} laid down for them — 2 phases of this turn remain to be acted on.`,
          ),
        },
        want: { player: 0, told: true },
      };
    },
  },
];

/** Realm 0's capital, the province beside the middle at `i`, held by it: its founding capital (homeProvinceIdFor). */
const aCapitalBeside = (b: Board, i = 0) => {
  const home = ring1(b, i);
  holds(b, home);
  realm(b)['homeProvinceId'] = home.id;
  return home;
};
/** Consecrate (B-09d): any hero of a Divine realm whose White Magic counts 2 or more (his realm's alignment skill
 *  counted: White 1 trained counts 2, R-280), for 5g, in a province of his realm bordering its founding capital while it
 *  holds it, or a province it holds consecrated; never the capital itself (R-282, R-283). No limit, no once a turn. */
export const CONSECRATE_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Consecrate: a hero of a Divine realm, not the king, hallows a province beside the capital for 5g',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { here }) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'],
          told: says(o, `✨`) && says(o, `consecrates ${here.name} for 5g! Holy ground: +30% tax`),
        },
        want: { holy: [here.id], told: true },
      };
    },
  },
  {
    // R-280: a Divine hero's White 1 counts 2, so a king who starts with White 1 consecrates from the first turn
    name: 'Consecrate: White 1 trained counts 2 in a Divine realm, enough (R-280)',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      return { hero: king(b, { skills: skilled({ white: 1 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { here }) {
      return {
        got: { holy: realmOf(o, 0)['consecratedProvIds'], told: says(o, `consecrates ${here.name}`) },
        want: { holy: [here.id], told: true },
      };
    },
  },
  {
    // kept from tests/hierophant-no-consecrate.test.js (plan P1-14f; R-116), stricter: the old script took any key of
    // the realm's named "consecrat…" for the province hallowed; here the province is the one hallowed
    name: 'Consecrate: hallowing a province earns the hero no Hierophant merit (R-116)',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      return { hero: king(b, { skills: skilled({ white: 3 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'],
          told: says(o, `consecrates ${here.name}`),
          merit: (char(o, h)['tm'] as { holyCasts?: number } | undefined)?.holyCasts ?? 0,
        },
        want: { holy: [here.id], told: true, merit: 0 },
      };
    },
  },
  {
    name: 'Consecrate: only a Divine crown',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      creed(b, 'Good');
      return { hero: king(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, 'the gods answer only Divine crowns'),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    name: 'Consecrate: only a province of the realm’s own',
    stage(b) {
      settled(b.X);
      aCapitalBeside(b);
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, 'only a province of your own realm can be consecrated'),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    // R-282: the capital is where the chain starts, and is never consecrated itself
    name: 'Consecrate: never the capital itself (R-282)',
    stage(b) {
      holds(b, b.X);
      realm(b)['homeProvinceId'] = b.X.id;
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { here }) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, `${here.name} is your capital, where holy ground begins`),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    name: 'Consecrate: ground already holy needs no second blessing',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      realm(b)['consecratedProvIds'] = [b.X.id];
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { here }) {
      return {
        got: { holy: realmOf(o, 0)['consecratedProvIds'], refused: says(o, `${here.name} is already consecrated`) },
        want: { holy: [here.id], refused: true },
      };
    },
  },
  {
    name: 'Consecrate: holy ground grows only beside the capital or holy ground',
    stage(b) {
      holds(b, b.X);
      const home = ring2(b, 0);
      holds(b, home);
      realm(b)['homeProvinceId'] = home.id;
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { here }) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, `${here.name} borders neither your capital nor your consecrated ground`),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    // R-281: holy ground laid under the old rule, away from the capital, stays holy, and new ground grows beside it;
    // and there is no limit, whatever the hero's White
    name: 'Consecrate: beside holy ground far from the capital, with three held already (R-281, no limit)',
    stage(b) {
      holds(b, b.X);
      const home = ring2(b, 0);
      holds(b, home);
      realm(b)['homeProvinceId'] = home.id;
      const there = ring1(b, 1);
      holds(b, there);
      const more = [ring2(b, 5), ring2(b, 7)];
      for (const p of more) holds(b, p);
      realm(b)['consecratedProvIds'] = [there.id, ...more.map((p) => p.id)];
      return {
        hero: at(b, { skills: skilled({ white: 2 }) }),
        here: b.X,
        there,
        orders: plan(order('consecrate')),
      };
    },
    check(o, { here }) {
      const holy = (realmOf(o, 0)['consecratedProvIds'] ?? []) as number[];
      return {
        got: { held: holy.length, hallowed: holy.includes(here.id), told: says(o, `consecrates ${here.name}`) },
        want: { held: 4, hallowed: true, told: true },
      };
    },
  },
  {
    // R-283: the chain grows from the founding capital only while the realm holds it
    name: 'Consecrate: beside the founding capital, lost, refused (R-283)',
    stage(b) {
      holds(b, b.X);
      const home = ring1(b, 0);
      settled(home);
      b.own(home, 1);
      realm(b)['homeProvinceId'] = home.id;
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o, { here }) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, `${here.name} borders neither your capital nor your consecrated ground`),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    name: 'Consecrate: no White magic, no holy ground',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      return { hero: at(b), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, 'consecration flows from the White arts — a hero must count White Magic 2 or more'),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    name: 'Consecrate: a treasury of 4g cannot pay its 5g',
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b);
      realm(b)['gold'] = 4;
      return { hero: at(b, { skills: skilled({ white: 2 }) }), here: b.X, orders: plan(order('consecrate')) };
    },
    check(o) {
      return {
        got: {
          holy: realmOf(o, 0)['consecratedProvIds'] ?? [],
          refused: says(o, 'the treasury cannot pay the 5g a consecration costs'),
        },
        want: { holy: [], refused: true },
      };
    },
  },
  {
    // a hero's order, not a king's: R-256's once a turn doesn't reach it. The king hallows the middle in the first
    // phase, and a hero of his realm a province beside it in the second: a chain of two from the capital in one turn
    name: 'Consecrate: two heroes lay a chain of two from the capital in one turn, 5g each',
    wholeTurnOnly: true,
    stage(b) {
      holds(b, b.X);
      aCapitalBeside(b, 0);
      const there = ring1(b, 3);
      holds(b, there);
      const other = hero(b, { player: 0, at: there, skills: skilled({ white: 2 }) });
      other['hpEarned'] = Math.max(0, other.maxHp - 15);
      return {
        hero: king(b, { skills: skilled({ white: 2 }) }),
        here: b.X,
        there,
        other,
        orders: plan(order('consecrate')),
        otherOrders: plan(order('rest'), order('consecrate')),
      };
    },
    check(o, { here, there, other }) {
      const t = must(there, 'there');
      const holy = (realmOf(o, 0)['consecratedProvIds'] ?? []) as number[];
      return {
        got: {
          holy: [holy.includes(here.id), holy.includes(t.id)],
          second: saysOf(o, must(other, 'the other hero'), `consecrates ${t.name} for 5g!`),
        },
        want: { holy: [true, true], second: true },
      };
    },
  },
];

export const BROKER_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Broker: a Neutral king hires a hero by courier in a province the realm has seen, where he stands',
    stage(b) {
      creed(b, 'Neutral');
      const there = ring1(b, 2);
      settled(there);
      there.visitedBy = [0];
      const h = king(b);
      const other = wanderer(b, there);
      // the Broker names a hero by his place in the list of characters (his id, in a real game)
      return {
        hero: h,
        other,
        here: b.X,
        there,
        orders: plan(order('broker', `hire:${String(b.G.characters.indexOf(other))}`)),
      };
    },
    check(o, { other, there }) {
      const w = char(o, must(other, 'the wanderer'));
      const t = must(there, 'there');
      return {
        got: {
          serves: [w.player, w['pay'], w.location],
          alignmentPart: w['_hireAlignWage'], // kept for his skill's rises (R-427)
          heroes: (realmOf(o, 0)['heroes'] as number[]).includes(w.id),
          told: says(
            o,
            `🤝 Brokered: ${w.name} (Human, Divine) in ${t.name} accepts ${realmOf(o, 0).name}'s terms by courier — 4g/turn. They may act from Early Summer onwards, from where they stand.`,
          ),
          toldHim: saysOf(o, w, '🤝 Brokered:'),
        },
        want: { serves: [0, 4, t.id], alignmentPart: 3, heroes: true, told: true, toldHim: true },
      };
    },
  },
  {
    name: 'Broker under Granaries: the confirmation gives his price, then the wage a turn after the cut (R-232)',
    stage(b) {
      creed(b, 'Neutral');
      must(b.G.players[0], 'realm 0')['discoveries'] = [{ id: 'sd17' }];
      const there = ring1(b, 2);
      settled(there);
      there.visitedBy = [0];
      const h = king(b);
      const other = wanderer(b, there);
      return {
        hero: h,
        other,
        here: b.X,
        there,
        orders: plan(order('broker', `hire:${String(b.G.characters.indexOf(other))}`)),
      };
    },
    check(o) {
      return {
        got: { told: says(o, "'s terms by courier — 4g, then 3g a turn. They may act from") },
        want: { told: true },
      };
    },
  },
  {
    name: 'Broker: a hero in a province the realm has never seen is out of the agents’ reach',
    stage(b) {
      creed(b, 'Neutral');
      const there = ring1(b, 2);
      unseen(there);
      const h = king(b);
      const other = wanderer(b, there);
      return {
        hero: h,
        other,
        here: b.X,
        there,
        orders: plan(order('broker', `hire:${String(b.G.characters.indexOf(other))}`)),
      };
    },
    check(o, { other }) {
      return {
        got: {
          player: char(o, must(other, 'the wanderer')).player,
          told: says(o, "brokers find no such hero within reach of the realm's agents."),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Broker: a hero released from service this turn hears no offers by courier either',
    stage(b) {
      creed(b, 'Neutral');
      b.own(b.X, 0);
      const h = king(b);
      const other = wanderer(b, b.X);
      other['_releasedTurn'] = b.G.turn;
      return {
        hero: h,
        other,
        here: b.X,
        orders: plan(order('broker', `hire:${String(b.G.characters.indexOf(other))}`)),
      };
    },
    check(o, { other }) {
      return {
        got: {
          player: char(o, must(other, 'the wanderer')).player,
          told: says(o, 'was only just released from service and will hear no offers this turn.'),
        },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: 'Broker: a treasury short of the wage hires no one',
    stage(b) {
      creed(b, 'Neutral');
      realm(b)['gold'] = 3;
      b.own(b.X, 0);
      const h = king(b);
      const other = wanderer(b, b.X);
      return {
        hero: h,
        other,
        here: b.X,
        orders: plan(order('broker', `hire:${String(b.G.characters.indexOf(other))}`)),
      };
    },
    check(o, { other }) {
      const w = char(o, must(other, 'the wanderer'));
      return {
        got: { player: w.player, told: says(o, `cannot afford ${w.name} — needs 4g/turn.`) },
        want: { player: null, told: true },
      };
    },
  },
  {
    name: "Broker: a king's order of each kind once a turn (R-256): a second Broker in the turn is refused",
    stage(b) {
      creed(b, 'Neutral');
      const there = ring1(b, 3);
      there['exploredBy'] = { 0: 10 };
      const yonder = ring1(b, 0);
      yonder['exploredBy'] = { 0: 10 };
      return {
        hero: king(b),
        here: b.X,
        there,
        orders: plan(order('broker', `spy:${String(there.id)}`), order('broker', `spy:${String(yonder.id)}`)),
      };
    },
    check(o) {
      return {
        got: {
          bought: o.lines.filter((l) => l.text.includes('brokers buy word from')).length,
          refused: says(o, 'the king has already given a Broker order this turn'),
        },
        want: { bought: 1, refused: true },
      };
    },
  },
  {
    // R-256, the maintainers' answer of 8 December 2026: an order given counts, though it is refused (the province
    // was never seen), so the second Broker of the turn is refused as given already, not for its province
    name: "Broker: a king's order refused for its target still counts as given this turn (R-256)",
    stage(b) {
      creed(b, 'Neutral');
      const there = ring1(b, 3);
      unseen(there);
      const yonder = ring1(b, 0);
      yonder['exploredBy'] = { 0: 10 };
      return {
        hero: king(b),
        here: b.X,
        there,
        orders: plan(order('broker', `spy:${String(there.id)}`), order('broker', `spy:${String(yonder.id)}`)),
      };
    },
    check(o) {
      return {
        got: {
          refusedForItsProvince: o.lines.filter((l) => l.text.includes('can only reach provinces the realm has seen'))
            .length,
          bought: o.lines.filter((l) => l.text.includes('brokers buy word from')).length,
          refusedAsGiven: says(o, 'the king has already given a Broker order this turn'),
        },
        want: { refusedForItsProvince: 1, bought: 0, refusedAsGiven: true },
      };
    },
  },
  {
    name: 'Broker: word bought from a province the realm has seen, for 2g',
    stage(b) {
      creed(b, 'Neutral');
      const there = ring1(b, 3);
      there['exploredBy'] = { 0: 10 };
      return { hero: king(b), here: b.X, there, orders: plan(order('broker', `spy:${String(there.id)}`)) };
    },
    check(o, { hero: h, there }) {
      const t = must(there, 'there');
      return {
        got: {
          bought: says(o, `🤝 ${h.name}'s brokers buy word from ${t.name} (2g).`),
          spied: says(o, `spies on ${t.name}: controlled by no-one`),
        },
        want: { bought: true, spied: true },
      };
    },
  },
  {
    name: 'Broker: word only from a province the realm has seen',
    stage(b) {
      creed(b, 'Neutral');
      const there = ring1(b, 3);
      unseen(there);
      return { hero: king(b), here: b.X, there, orders: plan(order('broker', `spy:${String(there.id)}`)) };
    },
    check(o) {
      return {
        got: {
          refused: says(o, 'your brokers can only reach provinces the realm has seen.'),
          spied: says(o, 'spies on'),
        },
        want: { refused: true, spied: false },
      };
    },
  },
  {
    name: 'Broker: word costs 2g the treasury must have',
    stage(b) {
      creed(b, 'Neutral');
      realm(b)['gold'] = 1;
      b.own(b.X, 0);
      return { hero: king(b), here: b.X, orders: plan(order('broker', `spy:${String(b.X.id)}`)) };
    },
    check(o) {
      return {
        got: {
          refused: says(o, 'brokered intelligence costs 2g — the treasury cannot cover it.'),
          spied: says(o, 'spies on'),
        },
        want: { refused: true, spied: false },
      };
    },
  },
  {
    name: 'Broker: an order naming neither a hero nor a province does nothing',
    stage(b) {
      creed(b, 'Neutral');
      return { hero: king(b), here: b.X, orders: plan(order('broker')) };
    },
    check(o) {
      return {
        got: { told: says(o, 'Broker requires a target — a hero to hire or a province to buy word from.') },
        want: { told: true },
      };
    },
  },
  {
    // the case above reads the words after the name: this one, the king the line names
    name: 'Broker: the line of an order naming no target names the king who gave it',
    stage(b) {
      creed(b, 'Neutral');
      return { hero: king(b), here: b.X, orders: plan(order('broker')) };
    },
    check(o, { hero: h }) {
      return {
        got: { told: says(o, `${char(o, h).name}: Broker requires a target`) },
        want: { told: true },
      };
    },
  },
  {
    name: 'Broker: only a Neutral crown keeps brokers',
    stage(b) {
      return { hero: king(b), here: b.X, orders: plan(order('broker', `spy:${String(b.X.id)}`)) };
    },
    check(o) {
      return {
        got: { refused: says(o, 'only a Neutral crown keeps the web of factors'), spied: says(o, 'spies on') },
        want: { refused: true, spied: false },
      };
    },
  },
  {
    name: 'Broker: only the king commands them',
    stage(b) {
      creed(b, 'Neutral');
      return { hero: at(b), here: b.X, orders: plan(order('broker', `spy:${String(b.X.id)}`)) };
    },
    check(o) {
      return {
        got: { refused: says(o, "only the KING commands the realm's brokers."), spied: says(o, 'spies on') },
        want: { refused: true, spied: false },
      };
    },
  },
  {
    name: 'Broker: a hero of another crown who is not the king hears first that only a Neutral crown keeps them',
    stage(b) {
      return { hero: at(b), here: b.X, orders: plan(order('broker', `spy:${String(b.X.id)}`)) };
    },
    check(o) {
      return {
        got: {
          creed: says(o, 'only a Neutral crown keeps the web of factors'),
          king: says(o, "only the KING commands the realm's brokers."),
          spied: says(o, 'spies on'),
        },
        want: { creed: true, king: false, spied: false },
      };
    },
  },
];

export const REMOVED_WILD_AND_PIT_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Awaken the Wild is no more, and is refused in plain words',
    stage(b) {
      return { hero: at(b, { skills: skilled({ druid: 5 }) }), here: b.X, orders: plan(order('awaken_wild')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          told: says(
            o,
            `${h.name}: Awaken the Wild is no more — Creatures and Monsters now come only by recruiting them where they live.`,
          ),
        },
        want: { led: [], told: true },
      };
    },
  },
  {
    name: 'Call from the Pit is no more, and is refused in plain words',
    stage(b) {
      creed(b, 'Evil');
      return { hero: at(b), here: b.X, orders: plan(order('call_pit')) };
    },
    check(o, { hero: h }) {
      return {
        got: { led: led(o, h), told: says(o, `${h.name}: Call from the Pit is no more`) },
        want: { led: [], told: true },
      };
    },
  },
  {
    name: 'Call to Arms is no more (B-09b): a Good king who names a province he holds is refused in plain words, and no company rises',
    stage(b) {
      creed(b, 'Good');
      const there = ring1(b, 0);
      holds(b, there);
      return { hero: king(b), here: b.X, there, orders: plan(order('call_to_arms', there.id)) };
    },
    check(o, { hero: h, there }) {
      return {
        got: {
          garrison: garrison(o, must(there, 'there')),
          told: says(o, `${h.name}: Call to Arms is no more.`),
        },
        want: { garrison: [], told: true },
      };
    },
  },
];

/** A comrade of realm 0 in the middle who swore `vow` (alive, unless `fallen`): his realm's alignment pinned by the
 *  case, never drawn (KD-691). */
const sworn = (b: Board, vow: string, fallen = false) => {
  const h = at(b);
  h['vow'] = vow;
  if (fallen) h.alive = false;
  return h;
};
export const SWEAR_A_VOW_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Swear a Vow (B-09b): a hero of a Good realm swears the Vow of the Quest in a province his realm holds',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('swear_vow', 'quest')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          vow: char(o, h)['vow'],
          told: says(
            o,
            `⚜ Swear a Vow — ${h.name} swears the Vow of the Quest in ${here.name}, and will keep it until they die.`,
          ),
        },
        want: { vow: 'quest', told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b): refused in a province his realm does not hold',
    stage(b) {
      creed(b, 'Good');
      b.own(b.X, null);
      return { hero: at(b), here: b.X, orders: plan(order('swear_vow', 'banner')) };
    },
    check(o, { hero: h, here }) {
      return {
        got: {
          vow: char(o, h)['vow'],
          told: says(o, `${h.name}: a vow is sworn only in a province of your own realm — ${here.name} is not yours.`),
        },
        want: { vow: undefined, told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b): only the heroes of a Good realm swear vows',
    stage(b) {
      creed(b, 'Neutral');
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('swear_vow', 'banner')) };
    },
    check(o, { hero: h }) {
      return {
        got: { vow: char(o, h)['vow'], told: says(o, `${h.name}: only the heroes of a Good realm swear vows.`) },
        want: { vow: undefined, told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b): a hero who has sworn one swears no other',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      const h = at(b);
      h['vow'] = 'mercy';
      return { hero: h, here: b.X, orders: plan(order('swear_vow', 'lore')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          vow: char(o, h)['vow'],
          told: says(
            o,
            `${h.name} has already sworn the Vow of Mercy — a hero swears one vow, and keeps it until they die.`,
          ),
        },
        want: { vow: 'mercy', told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b): a vow another living hero of the realm holds is not free',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      const other = sworn(b, 'champion');
      return { hero: at(b), here: b.X, other, orders: plan(order('swear_vow', 'champion')) };
    },
    check(o, { hero: h, other }) {
      const holder = must(other, 'the holder');
      return {
        got: {
          vow: char(o, h)['vow'],
          held: char(o, holder)['vow'],
          told: says(
            o,
            `${h.name} cannot swear the Vow of the Champion: ${holder.name} holds it — each vow is held by one hero of the realm at a time.`,
          ),
        },
        want: { vow: undefined, held: 'champion', told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b): a vow whose hero has died is free to swear again',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      sworn(b, 'champion', true);
      return { hero: at(b), here: b.X, orders: plan(order('swear_vow', 'champion')) };
    },
    check(o, { hero: h }) {
      return { got: { vow: char(o, h)['vow'] }, want: { vow: 'champion' } };
    },
  },
  {
    name: 'Swear a Vow (B-09b): an order that names no vow is refused',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('swear_vow', 'glory')) };
    },
    check(o, { hero: h }) {
      return {
        got: { vow: char(o, h)['vow'], told: says(o, `${h.name}: Swear a Vow must name one of the five vows.`) },
        want: { vow: undefined, told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b, item 10): a hero who leads companies cannot swear the Vow of Mercy, whose bond forbids him any',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      const h = at(b);
      h.armies = companies(1);
      return { hero: h, here: b.X, orders: plan(order('swear_vow', 'mercy')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          vow: char(o, h)['vow'],
          led: led(o, h),
          told: says(
            o,
            `${h.name} cannot swear the Vow of Mercy while leading companies: its bond forbids leading any. Hand them over or garrison them first.`,
          ),
        },
        want: { vow: undefined, led: ['Average Men-at-Arms'], told: true },
      };
    },
  },
  {
    name: 'Swear a Vow (B-09b, item 10): a hero who leads none swears the Vow of Mercy',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      return { hero: at(b), here: b.X, orders: plan(order('swear_vow', 'mercy')) };
    },
    check(o, { hero: h }) {
      return { got: { vow: char(o, h)['vow'] }, want: { vow: 'mercy' } };
    },
  },
  {
    name: 'Recruit Armies (B-09b, item 10): a hero sworn to the Vow of Mercy raises no company to lead himself',
    wholeTurnOnly: true,
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      return { hero: sworn(b, 'mercy'), here: b.X, orders: plan(order('recruit', 'Shieldwall Levies|1')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          paid: treasury(o, 18),
          told: says(
            o,
            `${h.name} is bound by the Vow of Mercy: its bond forbids this order. The order comes to nothing.`,
          ),
        },
        want: { led: [], paid: false, told: true },
      };
    },
  },
  {
    name: 'Recruit Armies (B-09b, item 10): a hero sworn to the Vow of Mercy may still muster companies into the garrison',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      return {
        hero: sworn(b, 'mercy'),
        here: b.X,
        orders: plan(order('recruit', 'Shieldwall Levies|1,to:garrison')),
      };
    },
    check(o, { hero: h, here }) {
      return {
        got: { led: led(o, h), garrison: garrison(o, here) },
        want: { led: [], garrison: ['Shieldwall Levies'] },
      };
    },
  },
  {
    name: 'Recruit Armies (B-09b, item 10): no company is raised for a comrade sworn to the Vow of Mercy',
    stage(b) {
      creed(b, 'Good');
      holds(b, b.X);
      const other = sworn(b, 'mercy');
      return {
        hero: at(b),
        here: b.X,
        other,
        orders: plan(order('recruit', `Shieldwall Levies|1,to:${String(other.id)}`)),
      };
    },
    check(o, { hero: h, other }) {
      const m = must(other, 'the comrade sworn to Mercy');
      return {
        got: {
          led: [led(o, h), led(o, m)],
          paid: treasury(o, 18),
          told: says(
            o,
            `${h.name}: ${m.name} is bound by the Vow of Mercy and may lead no companies — no company is raised.`,
          ),
        },
        want: { led: [[], []], paid: false, told: true },
      };
    },
  },
];

export const AWAKEN_GROVE_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Awaken Grove: in a forest of the realm’s own, Forest Ents march with the druid',
    stage(b) {
      holds(b, b.X);
      b.X.terrain = 'forest';
      return { hero: at(b, { skills: skilled({ druid: 7 }) }), here: b.X, orders: plan(order('awaken_grove')) };
    },
    check(o, { here }) {
      return {
        got: {
          told:
            says(o, `🌳`) && says(o, `awakens the grove of ${here.name} — Forest Ents tear their roots from the earth`),
        },
        want: { told: true },
      };
    },
  },
  {
    name: 'Awaken Grove: the Ents go back to their roots at the turn’s end',
    wholeTurnOnly: true,
    stage(b) {
      holds(b, b.X);
      b.X.terrain = 'forest';
      return { hero: at(b, { skills: skilled({ druid: 7 }) }), here: b.X, orders: plan(order('awaken_grove')) };
    },
    check(o, { hero: h }) {
      return { got: { led: led(o, h) }, want: { led: [] } };
    },
  },
  {
    name: 'Awaken Grove: wild land of the realm’s own wakes as well as forest',
    stage(b) {
      holds(b, b.X);
      b.X['race'] = 'Primal:Bear';
      return { hero: at(b, { skills: skilled({ druid: 7 }) }), here: b.X, orders: plan(order('awaken_grove')) };
    },
    check(o, { here }) {
      return { got: { told: says(o, `awakens the grove of ${here.name}`) }, want: { told: true } };
    },
  },
  {
    name: 'Awaken Grove: refused without the Druid mastery (7)',
    stage(b) {
      holds(b, b.X);
      b.X.terrain = 'forest';
      return { hero: at(b, { skills: skilled({ druid: 6 }) }), here: b.X, orders: plan(order('awaken_grove')) };
    },
    check(o) {
      return {
        got: { refused: says(o, 'lacks the Druid mastery (7) to Awaken a Grove.'), woke: says(o, 'awakens the grove') },
        want: { refused: true, woke: false },
      };
    },
  },
  {
    name: 'Awaken Grove: refused on open plain of the realm’s own',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b, { skills: skilled({ druid: 7 }) }), here: b.X, orders: plan(order('awaken_grove')) };
    },
    check(o, { hero: h }) {
      return {
        got: {
          led: led(o, h),
          refused: says(
            o,
            'Awaken Grove works only while standing in an OWNED forest, jungle or wild (Creature or Monster) province.',
          ),
        },
        want: { led: [], refused: true },
      };
    },
  },
  {
    name: 'Awaken Grove: refused in a forest the realm does not hold',
    stage(b) {
      settled(b.X);
      b.X.terrain = 'forest';
      return { hero: at(b, { skills: skilled({ druid: 7 }) }), here: b.X, orders: plan(order('awaken_grove')) };
    },
    check(o, { hero: h }) {
      return {
        got: { led: led(o, h), refused: says(o, 'Awaken Grove works only while standing in an OWNED forest') },
        want: { led: [], refused: true },
      };
    },
  },
  {
    name: 'Awaken Grove is a mastery: once a turn, and a second is refused',
    wholeTurnOnly: true,
    stage(b) {
      holds(b, b.X);
      b.X.terrain = 'forest';
      return {
        hero: at(b, { skills: skilled({ druid: 7 }) }),
        here: b.X,
        orders: plan(order('awaken_grove'), order('awaken_grove')),
      };
    },
    check(o) {
      return {
        got: {
          woke: o.lines.filter((l) => l.text.includes('awakens the grove')).length,
          refused: says(o, 'mastery this turn'),
        },
        want: { woke: 1, refused: true },
      };
    },
  },
];

export const WILD_CALLING_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Wild Calling: refused without the Druid mastery (9)',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b, { skills: skilled({ druid: 8 }) }), here: b.X, orders: plan(order('wild_calling')) };
    },
    check(o) {
      return {
        got: { refused: says(o, 'lacks the Druid mastery (9) to sound a Wild Calling.') },
        want: { refused: true },
      };
    },
  },
  {
    name: 'Wild Calling: nothing wild stands here to answer',
    stage(b) {
      holds(b, b.X);
      const other = hero(b, { player: 1, at: b.X, troops: 3 });
      return { hero: at(b, { skills: skilled({ druid: 9 }) }), other, here: b.X, orders: plan(order('wild_calling')) };
    },
    check(o, { here }) {
      return {
        got: { told: says(o, `sounds a Wild Calling, but nothing wild stands in ${here.name} to answer it.`) },
        want: { told: true },
      };
    },
  },
  {
    name: 'Wild Calling: a wandering commander’s beasts break and follow a druid with room for one more',
    stage(b) {
      holds(b, b.X);
      const h = at(b, { skills: skilled({ druid: 9 }) });
      h.armies = companies(8, 'Great Bears');
      const other = hero(b, { player: null, at: b.X });
      other.armies = companies(30, 'Great Bears', 'Average', 'Primal');
      return { hero: h, other, here: b.X, orders: plan(order('wild_calling')) };
    },
    check(o, { hero: h, other, here }) {
      const w = must(other, 'the enemy');
      return {
        got: {
          led: [char(o, h).armies.length, char(o, w).armies.length],
          pacified: char(o, h).armies.filter((a) => a['_pacified']).length,
          told:
            says(o, `🐾`) &&
            says(
              o,
              `sounds a Wild Calling in ${here.name} — 1 of 30 wild creatures answer and fall in behind your banner (torn from ${w.name})!`,
            ),
        },
        want: { led: [9, 29], pacified: 1, told: true },
      };
    },
  },
  {
    name: 'Wild Calling: never from the realm’s own commanders, nor from a realm it is not at war with; and men are deaf to it',
    stage(b) {
      holds(b, b.X);
      const own = hero(b, { player: 0, at: b.X });
      own.armies = companies(3, 'Great Bears');
      const ally = hero(b, { player: 2, at: b.X });
      ally.armies = companies(3, 'Great Bears');
      const foe = hero(b, { player: 1, at: b.X, troops: 3 });
      return {
        hero: at(b, { skills: skilled({ druid: 9 }) }),
        other: foe,
        here: b.X,
        orders: plan(order('wild_calling')),
      };
    },
    check(o, { here }) {
      return {
        got: { told: says(o, `nothing wild stands in ${here.name} to answer it.`) },
        want: { told: true },
      };
    },
  },
];

export const GRAND_DESIGN_ORDER_CASES: RecruitHireAndWorksOrderCase[] = [
  {
    name: 'Grand Design: a Sage of 9 raises his realm’s Wonder where he stands',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b, { skills: skilled({ sage: 9 }) }), here: b.X, orders: plan(order('grand_design')) };
    },
    check(o, { here }) {
      const r = realmOf(o, 0);
      const gd = (province(o, here)['grandDesign'] ?? {}) as Record<string, unknown>;
      return {
        got: {
          wonder: [gd['owner'], gd['name'], gd['alignment'], gd['builtTurn']],
          realm: [r['gdProvinceId'], r['gdName'], ((r['discoveries'] ?? []) as { id: string }[]).map((d) => d.id)],
          told:
            says(o, `🏗`) &&
            says(
              o,
              `completes ${r.name}'s Grand Design — the Grand Cathedral, a Wonder of the age, raised in ${here.name}!`,
            ),
        },
        want: {
          wonder: [0, 'Grand Cathedral', 'Divine', o.turn],
          realm: [here.id, 'Grand Cathedral', ['gd']],
          told: true,
        },
      };
    },
  },
  {
    name: 'Grand Design: refused without the Sage mastery (9)',
    stage(b) {
      holds(b, b.X);
      return { hero: at(b, { skills: skilled({ sage: 8 }) }), here: b.X, orders: plan(order('grand_design')) };
    },
    check(o, { here }) {
      return {
        got: {
          wonder: province(o, here)['grandDesign'] ?? null,
          refused: says(o, 'lacks the Sage mastery (9) to realise a Grand Design.'),
        },
        want: { wonder: null, refused: true },
      };
    },
  },
  {
    name: 'Grand Design: there can be only one',
    stage(b) {
      holds(b, b.X);
      realm(b)['discoveries'] = [{ id: 'gd' }];
      return { hero: at(b, { skills: skilled({ sage: 9 }) }), here: b.X, orders: plan(order('grand_design')) };
    },
    check(o, { here }) {
      return {
        got: {
          wonder: province(o, here)['grandDesign'] ?? null,
          refused: says(o, 'has already completed its Grand Design — there can be only one.'),
        },
        want: { wonder: null, refused: true },
      };
    },
  },
];

/** Makes the realms plain: the bot world's realms differ from seed to seed (creed, folk, discoveries, treasury, home),
 *  so each becomes Divine, Human, with no discoveries and 20g, and its home is away from the middle (a province of its
 *  own there, or, if the board took them all, the first province beyond the middle). A case then stages what it needs. */
export const plainRealms = (b: Board) => {
  const beyond = must(
    b.G.world.provinces.find((p) => !b.near.includes(p)),
    'a province beyond the middle',
  );
  b.G.players.forEach((pl) => {
    Object.assign(pl, { alignment: 'Divine', race: 'Human', discoveries: [], gold: 20 });
    pl['homeProvinceId'] = pl.provinces[0] ?? beyond.id;
  });
};
/** Stages `c` on `b`, from plain realms. */
export const stageCase = (b: Board, c: RecruitHireAndWorksOrderCase): Staged => {
  plainRealms(b);
  return c.stage(b);
};

/** Every case, by order. */
export const RECRUIT_HIRE_AND_WORKS_ORDER_CASES: [string, RecruitHireAndWorksOrderCase[]][] = [
  ['recruit', RECRUIT_ORDER_CASES],
  ['hire', HIRE_ORDER_CASES],
  ['consecrate', CONSECRATE_ORDER_CASES],
  ['broker', BROKER_ORDER_CASES],
  ['awaken_wild, call_pit and call_to_arms', REMOVED_WILD_AND_PIT_ORDER_CASES],
  ['swear_vow', SWEAR_A_VOW_ORDER_CASES],
  ['awaken_grove', AWAKEN_GROVE_ORDER_CASES],
  ['wild_calling', WILD_CALLING_ORDER_CASES],
  ['grand_design', GRAND_DESIGN_ORDER_CASES],
];
