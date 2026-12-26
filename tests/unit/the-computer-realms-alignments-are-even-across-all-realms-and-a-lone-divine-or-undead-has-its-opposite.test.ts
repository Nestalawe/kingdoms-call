// The computer realms' alignments are dealt evenly across all the realms of a game, the players' included, and a lone
// Divine or Undead realm is given its opposite (R-516; the batch of 26 December 2026, item 4). Before it the computer
// realms were dealt so that each player met half friends and half foes, whatever the players already held.
// - `generateBotSetups` with players, over many seeds: no alignment is held by two realms more than another that a
//   computer realm could still have taken (Divine and Undead, one realm a game each, aside); a player's Divine is
//   met by a computer realm's Undead, and the other way round, even with one computer realm; with no Divine or
//   Undead player the computer realms hold both or neither; never two of either.
// - `pickBotAlignmentBalanced` on counts handed in: the least-held first; among those, the old half-friends,
//   half-foes count decides.
// A "never" and an "always": they hold by construction, whatever the dice; the seeds only vary the deals. The single
// picks are read from dice seeded here, so the alignments they show are the same every run.
// Level 1 (unit): the set-up's functions called on plain values. Not lower: the deal is worked out by the code. Not
// higher: no world is made and no turn played.
import '../lib/the-whole-engine.ts';
import { describe, expect, test } from 'vitest';
import { kcRng } from '../../src/engine/rng.ts';
import { generateBotSetups, pickBotAlignmentBalanced } from '../../src/engine/bots/setup.ts';

const ALL = ['Divine', 'Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Undead'] as const;
const ONE_A_GAME = ['Divine', 'Undead'];
const theCount = (held: readonly string[], alignment: string) => held.filter((a) => a === alignment).length;

/** The alignments of the realms of a game: the players' as given, then `bots` computer realms dealt from `seed`. */
function aGame(seed: number, players: readonly string[], bots: number) {
  kcRng.seed(seed);
  const dealt = generateBotSetups(
    players.map((alignment, i) => ({ alignment, kingdomName: 'Realm ' + String(i), kingName: 'King ' + String(i) })),
    bots,
    players.length,
  ).map((b) => b.alignment);
  return { players, dealt, all: [...players, ...dealt] };
}

/** Every mix of one to three players' alignments worth a case: each single one, and pairs and threes that crowd
 *  one alignment or hold Divine or Undead. */
const THE_PLAYERS: readonly (readonly string[])[] = [
  ...ALL.map((a) => [a]),
  ['Good', 'Good'],
  ['Good', 'Good', 'Good'],
  ['Evil', 'Pagan'],
  ['Divine', 'Good'],
  ['Undead', 'Evil', 'Evil'],
  ['Divine', 'Undead'],
  ['Neutral', 'Druidic', 'Pagan'],
];

describe('the computer realms dealt beside players', () => {
  for (const players of THE_PLAYERS)
    for (const bots of [1, 2, 3, 5, 7, 9])
      test(`players ${players.join(', ')} and ${String(bots)} computer realms`, () => {
        for (let seed = 1; seed <= 25; seed++) {
          const game = aGame(seed, players, bots);
          const say = `seed ${String(seed)}: ${game.dealt.join(', ')}`;
          // one Divine and one Undead realm a game, at most
          for (const a of ONE_A_GAME) expect(theCount(game.all, a), say).toBeLessThanOrEqual(1);
          // a lone Divine or Undead has its opposite: both are held, or neither
          expect(theCount(game.all, 'Divine'), say).toBe(theCount(game.all, 'Undead'));
          // exactly one of the two held by a player: a computer realm holds the other
          const playersHold = ONE_A_GAME.filter((a) => players.includes(a));
          const theOther = playersHold.length === 1 ? ONE_A_GAME.filter((a) => !players.includes(a)) : [];
          expect(game.dealt, say).toEqual(expect.arrayContaining(theOther));
          // even across all realms: a computer realm never takes an alignment while another it could take is held
          // by fewer realms. So of the alignments that may be held more than once, none a computer realm was dealt
          // is held by two more than another.
          const open = ALL.filter((a) => !ONE_A_GAME.includes(a));
          const fewest = Math.min(...open.map((a) => theCount(game.all, a)));
          for (const a of [...new Set(game.dealt)].filter((b) => !ONE_A_GAME.includes(b)))
            expect(theCount(game.all, a) - fewest, say + ' · ' + a).toBeLessThanOrEqual(1);
        }
      });
  test('with one computer realm beside a Divine player it is Undead, and beside an Undead player Divine', () => {
    for (let seed = 1; seed <= 25; seed++) {
      expect(aGame(seed, ['Divine', 'Good'], 1).dealt).toEqual(['Undead']);
      expect(aGame(seed, ['Evil', 'Undead'], 1).dealt).toEqual(['Divine']);
    }
  });
  test('with one computer realm and no Divine or Undead player it is neither', () => {
    for (let seed = 1; seed <= 25; seed++)
      for (const a of aGame(seed, ['Good', 'Neutral', 'Druidic', 'Pagan', 'Evil'], 1).dealt)
        expect(ONE_A_GAME).not.toContain(a);
  });
  test('six players of the six other alignments and two computer realms: Divine and Undead', () => {
    for (let seed = 1; seed <= 25; seed++)
      expect(aGame(seed, ['Good', 'Druidic', 'Neutral', 'Pagan', 'Evil', 'Good'], 2).dealt.sort()).toEqual([
        'Divine',
        'Undead',
      ]);
  });
});

describe('one pick, on the counts handed in', () => {
  const picks = (taken: Record<string, number>, players: string[], friends: number[], foes: number[], left: number) => {
    kcRng.seed(7);
    return [
      ...new Set(Array.from({ length: 200 }, () => pickBotAlignmentBalanced(taken, players, friends, foes, left))),
    ].sort();
  };
  test('the least-held alignments first, the players counted', () => {
    // Good is held twice, every other open alignment once: any but Good (Divine and Undead need two slots left)
    const taken = { Good: 2, Druidic: 1, Neutral: 1, Pagan: 1, Evil: 1 };
    expect(picks(taken, ['Good'], [0], [0], 1)).toEqual(['Druidic', 'Evil', 'Neutral', 'Pagan']);
  });
  test("among the least-held, the shorter of the player's columns of friends and foes decides", () => {
    // the least-held beside a Good player: Druidic (a friend), Neutral, Pagan and Evil (foes)
    // with one friend and no foe among the computer realms: a foe next
    expect(picks({ Good: 1 }, ['Good'], [1], [0], 1)).toEqual(['Evil', 'Neutral', 'Pagan']);
    // with a foe and no friend: a friend next
    expect(picks({ Good: 1 }, ['Good'], [0], [1], 1)).toEqual(['Druidic']);
    // a friend is wanted and none is among the least-held: the least-held stand
    expect(picks({ Good: 1, Druidic: 1 }, ['Good'], [0], [1], 1)).toEqual(['Evil', 'Neutral', 'Pagan']);
    expect(picks({ Good: 1, Evil: 1 }, ['Good'], [0], [1], 1)).toEqual(['Druidic']);
  });
  test('Divine or Undead only with two slots left, and the second of the pair at once', () => {
    expect(picks({}, ['Good'], [0], [0], 1)).not.toContain('Divine');
    expect(picks({}, ['Good'], [0], [0], 1)).not.toContain('Undead');
    expect(picks({ Divine: 1 }, ['Divine'], [0], [0], 3)).toEqual(['Undead']);
    expect(picks({ Good: 1, Undead: 1 }, ['Good'], [0], [1], 1)).toEqual(['Divine']);
  });
});
