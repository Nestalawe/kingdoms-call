// Claude's turn tool's sheet (tools/claudes-turns/the-sheet-a-person-or-claude-reads-first-of-a-realms-turn.ts),
// the page a person or Claude reads first of a realm's turn: its sections in order (the realm, its heroes, the land it
// holds, the realms it knows, the orders its form offers, a bot realm's own orders, the turn before's lines), each
// made from what the realm reads only; 15 KB at most however long the turn before's lines run, the lines cut with how
// many more report.json holds; a section of the bot's orders for a bot realm only. Each section has its room, and one
// that runs past it (eighteen heroes and more) keeps its lines whole and ends with how many it left out and where to
// read them; a line past 1,000 bytes is cut on a whole character (never inside one), with '…'. A fallen hero gets one
// short line: fallen, and where their body lies if the report's fallen list says; never the place and health
// the report still holds for them, as if they lived. A skeletal company is marked so: it is no company of the living,
// though its kind and quality read the same.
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
    expect(sheet).toContain('Realm of Fenwold, the realm played.');
    expect(sheet).toContain('gold 40');
    expect(sheet).toContain(
      '- 3 King Aldric, king: at Mossreach; hp 15/15; melee 3, tactical 2; armies: Elven Bowmen (Crack)',
    );
    expect(sheet).toContain(
      '## The land it holds (2 provinces)\n\nMossreach (forest, tax 4), Thornfield (plain, tax 3)',
    );
    expect(sheet).toContain('- Realm of Grell (realm 2, Evil): enemy');
    expect(sheet).toContain('- 3 King Aldric: Move (1), Defend');
    expect(sheet).toContain('- Line 2: a march');
    expect(sheet).not.toContain('more in report.json');
  });

  test('a bot realm’s sheet adds the orders it gave; another realm’s has none', () => {
    const bot = theSheetOfARealmsTurn(aStagedTurn(3, true));
    expect(bot).toContain('Realm of Fenwold, a bot realm.');
    expect(headings(bot)).toContain('## The orders it gave');
    expect(bot).toContain('- 3 King Aldric: Move — Thornfield / Defend');
    expect(headings(theSheetOfARealmsTurn(aStagedTurn(3)))).not.toContain('## The orders it gave');
  });

  test('15 KB at most however long the turn before runs, the lines cut with how many more there are', () => {
    const sheet = theSheetOfARealmsTurn(aStagedTurn(2_000));
    expect(Buffer.byteLength(sheet, 'utf8')).toBeLessThanOrEqual(THE_SHEETS_MOST_BYTES);
    expect(THE_SHEETS_MOST_BYTES).toBe(15_000);
    expect(sheet).toMatch(/- … \d+ more in report\.json \(lastTurnLog\)\n$/);
    expect(sheet).toContain('## The turn before, as the realm read it (2000 lines)');
  });

  test('Equip Items counts the items his slots may hold, one that two slots list once', () => {
    const turn = aStagedTurn(1);
    const rings = ['The First Ring', 'The Second Ring'].map((name) => ({ value: name, label: name }));
    const slots = [
      { slot: 'weapon', choices: [{ value: 'The Ash Spear', label: 'The Ash Spear' }] },
      { slot: 'ring', choices: rings },
      { slot: 'ring', choices: rings },
    ];
    turn.offered = [{ id: 7, name: 'Wren', orders: [{ order: 'Equip Items', targets: { kind: 'slots', slots } }] }];
    expect(theSheetOfARealmsTurn(turn)).toContain('- 7 Wren: Equip Items (3)\n');
  });

  test('a long section keeps its lines whole and says how many heroes it left out, and where', () => {
    const many = aStagedTurn(50, true);
    const heroes = Array.from({ length: 40 }, (_, i) => ({ id: 100 + i, name: `Hero ${String(i)} of the Long March` }));
    const orders = ['Move', 'Practice Skill', 'Research', 'Cast Spell', 'Explore', 'Search Lair', 'Recruit Armies'];
    many.offered = heroes.map((h) => ({
      ...h,
      orders: [
        ...orders.map((order) => ({ order, targets: { kind: 'typed' as const, field: 'text' } })),
        { order: 'Defend', targets: { kind: 'none' as const } },
      ],
    }));
    many.report['characters'] = heroes.map((h) => ({
      ...h,
      alive: true,
      hp: 10,
      maxHp: 10,
      locationName: 'Mossreach',
    }));
    many.theOrdersTheBotGave = {
      chars: Object.fromEntries(
        heroes.map((h) => [
          String(h.id),
          { name: h.name, ph: [0, 1, 2, 3, 4].map(() => ({ a: 'defend', d: 'Defend' })) },
        ]),
      ),
    };
    const sheet = theSheetOfARealmsTurn(many);
    expect(Buffer.byteLength(sheet, 'utf8')).toBeLessThanOrEqual(THE_SHEETS_MOST_BYTES);
    const section = (heading: string) =>
      sheet
        .split('\n## ')
        .find((s) => s.startsWith(heading))
        ?.split('\n')
        .filter((l) => l.startsWith('- ')) ?? [];
    const offered = section('The orders its form offers');
    const shown = offered.filter((l) => !l.startsWith('- …'));
    expect(shown.length).toBeLessThan(40);
    expect(
      shown.every((l) =>
        l.endsWith(
          ': Move (typed), Practice Skill (typed), Research (typed), Cast Spell (typed), Explore (typed), Search Lair (typed), Recruit Armies (typed), Defend',
        ),
      ),
    ).toBe(true);
    expect(offered.at(-1)).toBe(`- … ${String(40 - shown.length)} more heroes in offered.json`);
    const gave = section('The orders it gave');
    expect(
      gave.filter((l) => !l.startsWith('- …')).every((l) => l.endsWith(': Defend / Defend / Defend / Defend / Defend')),
    ).toBe(true);
    expect(gave.at(-1)).toMatch(/^- … \d+ more heroes in bot\.json$/);
    expect(section('Its heroes').at(-1)).toMatch(/^- … \d+ more heroes in report\.json \(characters\)$/);
    expect(section('The turn before').length, 'the turn before keeps some room').toBeGreaterThan(3);
  });

  test('a fallen hero gets one short line: fallen, and where their body lies if the report says; no place or health', () => {
    const turn = aStagedTurn(1);
    turn.report['characters'] = [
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
        alive: false,
        killedThisTurn: true,
        hp: 12,
        maxHp: 12,
        locationName: 'Mossreach',
        skills: { spy: 2 },
        armies: [{ type: 'Elven Bowmen', quality: 'Crack' }],
        items: [{ name: 'a lantern' }],
      },
      { id: 9, name: 'Odo Fernsby', isKing: true, alive: false, hp: 10, maxHp: 10, locationName: 'Mossreach' },
      // a fallen hero the report's fallen list doesn't name: no place
      { id: 11, name: 'Wenna Marsh', alive: false, hp: 8, maxHp: 8, locationName: 'Mossreach' },
    ];
    turn.report['visibleDeadHeroes'] = [
      { id: 7, name: 'Brin the Quiet', locationName: 'Thornfield', isOwn: true },
      { id: 9, name: 'Odo Fernsby', locationName: 'unknown', isOwn: true },
    ];
    const heroes = theSheetOfARealmsTurn(turn)
      .split('\n## ')
      .find((s) => s.startsWith('Its heroes'))
      ?.split('\n')
      .filter((l) => l.startsWith('- '));
    expect(heroes).toEqual([
      '- 3 King Aldric, king: at Mossreach; hp 15/15; melee 3, tactical 2; armies: Elven Bowmen (Crack); items 0',
      '- 7 Brin the Quiet, fallen; their body lies at Thornfield',
      '- 9 Odo Fernsby, king, fallen',
      '- 11 Wenna Marsh, fallen',
    ]);
  });

  test('a skeletal company is marked, beside a living one of the same kind', () => {
    const turn = aStagedTurn(1);
    const company = { type: 'Elven Bowmen', quality: 'Crack' };
    const [king] = turn.report['characters'] as Record<string, unknown>[];
    if (!king) throw new Error('the staged report has no king');
    king['armies'] = [
      { ...company, skeletal: true },
      { ...company, skeletal: false },
    ];
    expect(theSheetOfARealmsTurn(turn)).toContain('; armies: Elven Bowmen (Crack, skeletal), Elven Bowmen (Crack); ');
  });

  test('a line past 1,000 bytes is cut on a whole character, with an ellipsis', () => {
    const long = aStagedTurn(1);
    long.report['lastTurnLog'] = [{ text: '⚔️🛡️'.repeat(400) }];
    const line = theSheetOfARealmsTurn(long)
      .split('\n')
      .find((l) => l.startsWith('- ⚔'));
    expect(line?.endsWith('…')).toBe(true);
    expect(Buffer.byteLength(line ?? '', 'utf8')).toBeLessThanOrEqual(1_000);
    expect(line).not.toContain('\uFFFD');
    // no half of a character left at the cut (a lone surrogate)
    expect(line).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/);
  });
});
