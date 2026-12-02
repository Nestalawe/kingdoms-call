// Claude's turn tool's sheet (B-17aj: tools/claudes-turns/the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts),
// the page a person or Claude reads first of a realm's turn: its sections in order (the realm, its heroes, the land it
// holds, the realms it knows, the orders its form offers, a bot realm's own orders, the turn before's lines), each
// made from what the realm reads only; 15 KB at most however long the turn before's lines run, the lines cut with how
// many more report.json holds; a section of the bot's orders for a bot realm only.
// Level 1 (unit): the sheet is a pure function of a report and the offered orders, so a staged report (made-up names)
// pins it; no game needs to be played.
import { describe, expect, test } from 'vitest';
import {
  THE_SHEETS_MOST_BYTES,
  theSheetOfARealmsTurn,
  type WhatTheSheetReads,
} from '../../tools/claudes-turns/the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts';

/** A staged report: one realm with two heroes, two provinces, one realm known, and `lines` lines of the turn before. */
function aStagedTurn(lines: number, isBot = false): WhatTheSheetReads {
  return {
    game: 'bots-99',
    seed: 4242,
    realm: 1,
    turn: 6,
    isBot,
    report: {
      playerName: 'Realm of Fenwold',
      kingdom: { gold: 40, taxIncome: 31, alignment: 'Good', race: 'Elven', conceded: false },
      characters: [
        {
          id: 3,
          name: 'King Aldric',
          isKing: true,
          alive: true,
          hp: 15,
          maxHp: 15,
          locationName: 'Mossreach',
          skills: { melee: 3, sage: 0, tactical: 2 },
          armies: [{ type: 'Elven Bowmen', quality: 'Crack' }],
          items: [],
        },
        {
          id: 7,
          name: 'Brin the Quiet',
          alive: true,
          hp: 9,
          maxHp: 12,
          locationName: 'Thornfield',
          skills: { spy: 2 },
        },
      ],
      ownedProvinces: [
        { name: 'Mossreach', terrain: 'forest', tax: 4 },
        { name: 'Thornfield', terrain: 'plain', tax: 3 },
      ],
      diplomacy: { known: [{ index: 2, name: 'Realm of Grell', alignment: 'Evil', relation: 'enemy' }] },
      lastTurnLog: Array.from({ length: lines }, (_, i) => ({
        text: `Line ${String(i)}: ${'a march through the fens '.repeat(4)}`,
      })),
    },
    offered: [
      {
        id: 3,
        name: 'King Aldric',
        orders: [
          { order: 'Move', targets: { kind: 'a list', choices: [{ value: 'prov:4', label: 'North (Thornfield)' }] } },
          { order: 'Defend', targets: { kind: 'none' } },
        ],
      },
    ],
    theOrdersTheBotGave: isBot
      ? {
          chars: {
            '3': {
              name: 'King Aldric',
              ph: [
                { a: 'move', d: 'Move — Thornfield' },
                { a: 'defend', d: 'Defend' },
              ],
            },
          },
        }
      : null,
  };
}

const headings = (sheet: string) =>
  sheet
    .split('\n')
    .filter((l) => l.startsWith('## '))
    .map((l) => l.split(' (')[0]);

describe('the sheet of a realm’s turn', () => {
  test('its sections in order, each from the report', () => {
    const sheet = theSheetOfARealmsTurn(aStagedTurn(3));
    expect(headings(sheet)).toEqual([
      '## The realm',
      '## Its heroes',
      '## The land it holds',
      '## The realms it knows',
      '## The orders its form offers',
      '## The turn before, as the realm read it',
    ]);
    expect(sheet).toContain('# bots-99 (seed 4242), realm 1, the orders for turn 6');
    expect(sheet).toContain('gold 40');
    expect(sheet).toContain(
      '- 3 King Aldric, king: at Mossreach; hp 15/15; melee 3, tactical 2; armies: Elven Bowmen (Crack)',
    );
    expect(sheet).toContain('2 provinces: Mossreach (forest, tax 4), Thornfield (plain, tax 3)');
    expect(sheet).toContain('- Realm of Grell (realm 2, Evil): enemy');
    expect(sheet).toContain('- 3 King Aldric: Move (1), Defend');
    expect(sheet).toContain('- Line 2: a march');
    expect(sheet).not.toContain('more in report.json');
  });

  test('a bot realm’s sheet adds the orders it gave; another realm’s has none', () => {
    const bot = theSheetOfARealmsTurn(aStagedTurn(3, true));
    expect(headings(bot)).toContain('## The orders it gave');
    expect(bot).toContain('- 3 King Aldric: Move — Thornfield / Defend');
    expect(headings(theSheetOfARealmsTurn(aStagedTurn(3)))).not.toContain('## The orders it gave');
  });

  test('15 KB at most however long the turn before runs, the lines cut with how many more there are', () => {
    const sheet = theSheetOfARealmsTurn(aStagedTurn(2_000));
    expect(Buffer.byteLength(sheet, 'utf8')).toBeLessThanOrEqual(THE_SHEETS_MOST_BYTES);
    expect(THE_SHEETS_MOST_BYTES).toBe(15_000);
    expect(sheet).toMatch(/- … \d+ more in report\.json\n$/);
    expect(sheet).toContain('## The turn before, as the realm read it (2000 lines)');
  });
});
