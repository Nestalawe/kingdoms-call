// A computer realm plans from its view of the world as the last turn ended (B-17bh, R-043): the turn keeps a copy of
// the world as it loads it, and the view the bots read when they plan is worked out from that copy, so it is the view
// the realm's last report was built from, though the turn's start has changed the world by then.
// One staged world, two realms: realm 0 (Neutral) a computer realm, realm 1 (Evil) held by a person. Last turn realm
// 0's spies saw realm 1's home province and its Clairvoyance watched realm 1's king; this turn realm 1 declares war on
// realm 0, which an Evil realm's war does without warning, at the turn's start. By the time the bots plan, the turn's
// start has put that war in force, moved the spied province aside and cleared the Clairvoyance; the view realm 0's bots
// read still shows the province spied, the king watched and the two realms not at war, as its report did.
//
// Level 2 (scenario): one whole turn on the engine's modules (tests/lib/a-staged-turn-on-the-engines-modules.ts), the
// bots' plan stood in on its module (vi.spyOn) to read the view as the plan would, then run as it was. Not lower: what
// is tested is where the turn keeps its copy, before its start changes the world; a unit case can't place that call.
import { describe, expect, test, vi } from 'vitest';
import { aStagedTurnOnTheEnginesModules } from '../lib/a-staged-turn-on-the-engines-modules.ts';

interface ARealmStaged {
  _encountered?: number[];
  _spiedProvincesThisTurn?: number[];
  _clairCharThisTurn?: number | null;
  homeProvinceId?: number;
}
interface AHeroStaged {
  id: number;
  player: number | null;
  isKing?: boolean;
  alive?: boolean;
}

describe('a computer realm plans from its view of the world as the last turn ended', () => {
  test("the view its bots read equals the view its last report was built from, though the turn's start has acted", async () => {
    const sc = await aStagedTurnOnTheEnginesModules({ seed: 20261204 });
    const { playerView } = await import('../../src/engine/sight/what-each-realm-may-see-of-the-world.ts');
    const { upgradeGameState } = await import('../../src/engine/saves/upgrade-a-saved-game-and-check-it.ts');
    const { THE_DIPLOMACY_LADDER } =
      await import('../../src/content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts');
    const theViewModule =
      await import('../../src/engine/bots/the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts');
    const thePlanModule =
      await import('../../src/engine/bots/bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts');

    // the world as the last turn ended
    const { S, setup } = sc.world({ realms: 2, alignments: ['Neutral', 'Evil'] });
    const players = S['players'] as ARealmStaged[];
    const characters = S['characters'] as AHeroStaged[];
    const [itsRealm, theRival] = players;
    const theRivalsKing = characters.find((c) => c.player === 1 && c.isKing && c.alive);
    if (!itsRealm || theRival?.homeProvinceId === undefined || !theRivalsKing)
      throw new Error('the staged world lacks a realm, a home or a king');
    const theProvinceItSpied = theRival.homeProvinceId;
    itsRealm._encountered = [1];
    theRival._encountered = [0];
    itsRealm._spiedProvincesThisTurn = [theProvinceItSpied];
    itsRealm._clairCharThisTurn = theRivalsKing.id;
    const theWorldAsItsReportWasBuiltFrom = JSON.parse(JSON.stringify(S)) as Parameters<typeof playerView>[0];
    upgradeGameState(theWorldAsItsReportWasBuiltFrom); // as the turn loads it

    // the bots' plan, stood in: the view realm 0's bots read, and the world as it stands, when they plan
    const plan =
      thePlanModule.botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning;
    const seenAtThePlan: { at?: { view: unknown; relationNow: unknown; spiedNow: unknown; watchedNow: unknown } } = {};
    vi.spyOn(
      thePlanModule,
      'botRealmsPlanTheTurnConcessionsMovementMusterEconomyActionsSpringOrdersHygieneAndTheReckoning',
    ).mockImplementation((turnContext) => {
      const realm0 = turnContext.G.players[0];
      seenAtThePlan.at = {
        view: theViewModule.theViewAComputerRealmPlansFrom(turnContext.G, 0),
        relationNow: turnContext.G.relations['0-1'],
        spiedNow: realm0?._spiedProvincesThisTurn,
        watchedNow: realm0?._clairCharThisTurn,
      };
      plan(turnContext);
    });

    // realm 0 a computer realm; realm 1's person declares war on it
    const rows = setup.map((sp) => ({
      id: sp.gamePlayerId,
      user_id: sp.id === 0 ? null : 'u1',
      player_index: sp.id,
      display_name: sp.name,
      orders:
        sp.id === 0
          ? null
          : JSON.stringify({
              orders: {},
              encounterPlans: {},
              kingSkills: {},
              diplomacy: { '0': THE_DIPLOMACY_LADDER.aWarIsDeclaredAs },
              discoveryChoices: {},
              callReckoning: false,
              concede: false,
              messages: [],
              heroOrder: [],
              forTurn: S.turn,
            }),
      orders_submitted: sp.id !== 0,
      turn_report: JSON.stringify(sp.id === 0 ? { isBot: true } : {}),
    }));
    sc.play(S, rows);

    const atThePlan = seenAtThePlan.at;
    if (!atThePlan) throw new Error("the bots' plan never ran");
    const { view, relationNow, spiedNow, watchedNow } = atThePlan;
    // the turn's start has acted on the world by the time the bots plan
    expect(relationNow, 'the war without warning, in force').toBe(THE_DIPLOMACY_LADDER.aWarIsDeclaredAs);
    expect(spiedNow, 'the spied province, moved aside').toEqual([]);
    expect(watchedNow, 'the Clairvoyance, cleared').toBeNull();
    // the view its bots read is the one its report was built from
    expect(view, "the view realm 0's bots read").toEqual(playerView(theWorldAsItsReportWasBuiltFrom, 0));
    const asSeen = view as ReturnType<typeof playerView>;
    expect(asSeen.sight.spied.has(theProvinceItSpied), 'the province its spies saw').toBe(true);
    expect(asSeen.watchedByClairvoyance?.hero.id, 'the king its Clairvoyance watched').toBe(theRivalsKing.id);
    expect(asSeen.realms[1]?.relation, 'the two realms, not yet at war').not.toBe(
      THE_DIPLOMACY_LADDER.aWarIsDeclaredAs,
    );
  });
});
