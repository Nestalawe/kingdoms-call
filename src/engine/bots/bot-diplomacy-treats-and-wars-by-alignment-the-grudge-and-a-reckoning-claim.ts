import { THE_TREAT_DECLARATION } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { THE_DIPLOMACY_LADDER } from '../../content/the-diplomacy-ladder-a-mutual-treats-step-a-wars-step-the-overtures-kind-and-the-small-games-alliance-limit.ts';
import { safeStartLocked } from '../army-tables.ts';
import { eachComputerRealmPlansFromItsInputInItsSeat } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import {
  theInputsOfTheComputerRealms,
  type TheInputAComputerRealmPlansFrom,
} from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';
import { botAlignFriendly, theCreedOfARealmAsTheComputerRealmKnowsIt } from './intel.ts';
import { theBotsKeepTheRelationsAsTheTurnBegan } from './the-world-a-computer-realm-plans-from-kept-as-the-last-turn-ended.ts';
import { BOT_WAR, botOwnPower, botRivalPower, botWarAssess } from './war.ts';
import { areAllied, areEnemies, realmHasMet } from '../realms/relations-and-captures.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { mayRealmsOfTheseAlignmentsBeAllied } from '../rules-on-plain-values/the-creeds-that-war-without-warning-break-an-alliance-into-war-and-conquer-by-a-doctrine.ts';
import { theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd } from './bot-realms-plan-the-turn-concessions-movement-muster-economy-actions-hygiene-the-reckoning-and-the-duel-forecast.ts';
import type { TurnContext } from '../turn/context.ts';

// Its types (plan P1-10b44): the context as the function reads it, each list as wide as the body's guards.
/** A realm's record, as a computer realm's input hands its own (B-17ck). */
type ARealmsRecord = NonNullable<ReturnType<TheInputAComputerRealmPlansFrom['realm']>>;
/** A bot realm's own record, which the grudge's truce is written on: for none, the TypeError its read would throw. */
function theBotsOwnRecord(input: TheInputAComputerRealmPlansFrom): ARealmsRecord {
  const bp = input.realm();
  if (!bp) throw new TypeError("Cannot read properties of undefined (reading '_botGrudgeTruce')");
  return bp;
}

// ── BOT DIPLOMACY: TREATS AND WARS BY ALIGNMENT, THE GRUDGE AND A RECKONING CLAIM (plan P1-08l1: lifted out of
// resolveTurn) ──────────────────────────────────────────────────────────────────────────────────────────────────────
// Each bot realm writes its declarations for the turn into the realms' declarations (turnContext.diploDeclarations),
// as a human realm's arrive with its orders: a Treat or war on each rival it had met when the turn began
// (turnContext._botEncounteredAtStart). The rules, in order, are in the comment at the top of the function. resolveTurn
// calls it once a turn, before the first phase, between the research choices and war without warning, so an Evil or
// Undead bot's war is in force this very turn (a maintainer's answer of 30 November: one call a turn). It does nothing
// while Safe Start holds, and offers no Treat in a game begun with three realms or fewer (R-255). A human realm's war
// on a bot is remembered (the grudge) after it, by theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared, below.
// It takes the turn's context (src/engine/turn/context.ts) and nothing else; its lines keep resolveTurn's indent (plan
// P1-08's Decisions).
export function botDiplomacyTreatsAndWarsByAlignmentTheGrudgeAndAReckoningClaim(
  turnContext: Pick<TurnContext, 'G' | 'diploDeclarations' | '_botPlayerIdx' | '_botEncounteredAtStart'> & {
    readonly turnLog?: TurnContext['turnLog'] | undefined;
  },
) {
  // the turn calls it with its context, not through the plan, so it makes the computer realms' inputs as the plan's
  // entry point does (B-17cj), and hands each realm's to the helpers that take it
  const { G, diploDeclarations, _botPlayerIdx, _botEncounteredAtStart } = turnContext;
  // a realm's declarations this turn, written back where the code made them none
  const theDeclarationsOf = (from: number) => {
    const its = diploDeclarations[from] ?? {};
    diploDeclarations[from] = its;
    return its;
  };
  // R-255: in a game begun with three realms or fewer a realm may only declare war, so a bot there offers no Treat (no
  // peace, no alliance), whatever moves it to one; its wars are declared as anywhere else. It reads the mark as its
  // report shows it, from its view.
  // R-275: nor a Treat for an alliance (to a realm at peace with it) when its creed and the rival's, as its Diplomacy
  // card shows it, may not ally (a Good realm and an Evil or Undead one); peace with a realm at war it still offers.
  const offerATreat = (input: TheInputAComputerRealmPlansFrom, from: number, to: number) => {
    if (input.view().diplomacyWarOnly) return;
    if (
      !areEnemies(turnContext, from, to) &&
      !mayRealmsOfTheseAlignmentsBeAllied(
        input.realm()?.alignment,
        theCreedOfARealmAsTheComputerRealmKnowsIt(input, to),
      )
    )
      return;
    theDeclarationsOf(from)[to] = THE_TREAT_DECLARATION;
  };
  // the relations as the turn began, kept for the bots' plan (the bots' diplomacy call runs before a war without
  // warning is put in force: its victim learns of it only from its report at the turn's end, B-17h2)
  theBotsKeepTheRelationsAsTheTurnBegan(turnContext);
  // what the Loremaster's board listed as the last turn ended, kept before any bot sizes up a rival (B-17av, R-043)
  theBotsKeepWhatTheLoremastersBoardListedAtTheTurnsEnd(turnContext);
  if (safeStartLocked(G, G.turn)) return; // SAFE START: bots make no Treat or declaration before Turn SAFE_START_TURN either
  // ── BOT DIPLOMACY — ALIGNMENT DECIDES ────
  //
  // ALIGNMENTS_P is the moral spectrum — Divine(0) Good(1) Druidic(2) Neutral(3) Pagan(4) Evil(5)
  // Undead(6) — and it is now the WHOLE of a bot's foreign policy, replacing the old war-on-contact
  // default and the "bots are one bloc while a human king lives" rule:
  //
  // alignDistP <= 1 (same alignment, or one step along the spectrum)
  // → TREAT, every turn, until the pact is sealed. The engine moves one step per turn and only
  // on a MUTUAL treat (Enemy→Neutral→Allied), so a bot simply keeps offering: two adjacent
  // bots ally by construction (both sides declare in this same pass), and a human ally-to-be
  // joins by treating back. Stops once allied — there is nothing further to offer.
  // alignDistP >= 2 → WAR, if not already at war. No exceptions: a Divine bot fights Pagan, Evil and
  // Undead crowns whoever they are, human or bot.
  //
  // Because a distant rival is never treated with, a bot can never BE allied to a realm 2+ steps
  // away, so the war declaration above can never break one of its own alliances.
  //
  // ── LATE-GAME ESCAPE HATCH ────
  // Alignment governs the whole game EXCEPT at the very end. Once a rival holds a LIVE RECKONING
  // CLAIM, the bots' own alliance with him is no longer worth more than the game: every bot not
  // making the claim declares war on the claimant, even an alignment-brother it has been allied
  // with for twenty turns, and treats every OTHER realm (including ones 2+ steps away) so the field
  // can unite to deny him. This is deliberately narrower than the old coalition: it needs an actual
  // claim on the board, not merely a front-runner near the threshold, so ordinary play stays purely
  // alignment-driven and legible from the alignment wheel alone.
  // ── THE GRUDGE ────
  // A HUMAN king who declares war on a bot has burned that bridge permanently. The bot remembers it
  // for the rest of the game and will never again offer that realm a Treat — not when their
  // alignments sit one step apart, not when the field is uniting to deny a Reckoning claim. Since a
  // pact can only be sealed by a MUTUAL treat, refusing to offer is enough to make an alliance (or
  // even a return to peace) impossible. Stored on the bot's own player record so it survives the
  // save. It is recorded once the bots have declared, just before diplomacy is resolved
  // (theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared, below), so it holds from the next turn, when the
  // bot's realm reads the war in its Chronicle (R-043; a maintainer's answer of 30 November).
  // each realm's own record and heroes, through its input (B-17ck): its grudges, its living king, its land, its
  // concession
  const _grudgeAgainst = (input: TheInputAComputerRealmPlansFrom, rival: number) =>
    (input.realm()?.botGrudges ?? []).includes(rival);
  eachComputerRealmPlansFromItsInputInItsSeat(theInputsOfTheComputerRealms(G, _botPlayerIdx), (input, idx) => {
    const itsRecord = input.realm();
    if (!itsRecord) return; // a seat with no realm makes no declarations
    if (itsRecord.conceded) return; // a conceded realm makes no declarations
    const itsKingLives = input.heroes().some((c) => c.isKing);
    if (!itsKingLives && !(asItsGuardReadsIt(itsRecord.provinces) ?? []).length) return;
    // from its view (B-17bk): the claim on the board, and each rival's fall as its
    // Diplomacy card shows it. The creeds (the claimant's, and botAlignFriendly's) are not moved yet: a claimant it
    // never met has no creed on its card.
    const view = input.view();
    const claimed = view.reckoning?.by;
    // R-244 (R-043, B-17ca): the claimant's king lives as far as the realm knows: unless it has word that a king of
    // the claimant's realm fell (its dead it knows of) and has seen no living king of that realm since (the heroes its
    // view shows); a king who fell out of its sight still lives to it
    const theClaimantsKingLivesAsItKnows = (claimant: number) =>
      !view.theDeadItKnowsOf.some((grave) => grave.isKing && grave.player === claimant) ||
      view.heroesItSees.some((h) => h.isKing && h.player === claimant);
    // The claimant, if any — the only thing that can override alignment.
    const claimBy = claimed != null && theClaimantsKingLivesAsItKnows(claimed) ? claimed : -1;
    // 2026-09-21 (Toby): a bot ALLIED with the claimant AND of the same alignment keeps faith — it
    // neither breaks with him nor joins a coalition against him; it just plays its ordinary
    // alignment diplomacy (so it stays his ally).
    const _loyalToClaimant =
      claimBy >= 0 &&
      claimBy !== idx &&
      areAllied(turnContext, idx, claimBy) &&
      // its own creed, and the claimant's as its Diplomacy card shows it (R-241: none for a realm it never met)
      asItsGuardReadsIt(itsRecord.alignment) != null &&
      itsRecord.alignment === theCreedOfARealmAsTheComputerRealmKnowsIt(input, claimBy);
    const denyingAClaim = claimBy >= 0 && claimBy !== idx && !_loyalToClaimant;
    const met: readonly (number | null | undefined)[] = _botEncounteredAtStart[idx] ?? [];
    met.forEach((rival) => {
      if (rival == null || rival === idx) return;
      const asItsCardShowsIt = view.realms[rival];
      if (!asItsCardShowsIt) return; // a seat with no realm in its view
      // a realm that has quit is not worth a declaration, as its Diplomacy card shows it: a concession ordered this turn
      // is in force on the world before the bots' diplomacy, on its card only next turn (B-17bv, R-043)
      if (asItsCardShowsIt.conceded) return;
      // skip a beaten realm, as the Diplomacy card shows it (R-043, B-17k1)
      if (asItsCardShowsIt.eliminated) return;
      // 2026-09-26b (Toby item 10): AGGRESSIVE bot diplomacy (chosen at game creation) — every bot
      // is at war with every HUMAN realm it has met and never offers one a Treat, whatever the
      // alignment wheel or a Reckoning claim says. Bot-to-bot diplomacy is unchanged.
      if (input.theBotsDiplomacy === 'hostile' && !_botPlayerIdx.has(rival)) {
        if (!areEnemies(turnContext, idx, rival)) theDeclarationsOf(idx)[rival] = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;
        return;
      }
      if (denyingAClaim) {
        if (rival === claimBy) {
          // The crown is on the table: break with him, ally or not.
          if (!areEnemies(turnContext, idx, rival))
            theDeclarationsOf(idx)[rival] = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;
        } else if (!areAllied(turnContext, idx, rival) && !_grudgeAgainst(input, rival)) {
          // Everyone else is a potential partner in denying the claim, whatever their alignment —
          // except a human king who once declared war on us. That grudge outlasts the endgame.
          offerATreat(input, idx, rival);
        }
        return;
      }
      // THE GRUDGE: they declared war on us once. No overture, ever again (no alliance, no peace
      // offer, no acceptance), whatever the alignment wheel or the war assessment says.
      const _grudge = _grudgeAgainst(input, rival);
      // 2026-09-29b (Toby): THE GRUDGE BENDS ONLY TO SURVIVAL. If the human it holds a grudge against
      // is 5× the bot's strength (as the bot reckons it), the bot swallows its pride and treats —
      // for peace, then an alliance — to save itself. Once the human is no more than 2× its
      // strength again, it remembers the grudge and breaks the alliance. (The flag in between is
      // hysteresis, so it does not flip every turn.)
      if (_grudge) {
        const _bp = theBotsOwnRecord(input);
        const truce = _bp._botGrudgeTruce ?? {};
        _bp._botGrudgeTruce = truce;
        const _r = botOwnPower(input) / Math.max(1, botRivalPower(input, rival));
        if (_r <= 1 / BOT_WAR.grudgeYield) truce[rival] = input.turn || 0;
        else if (_r >= 1 / BOT_WAR.grudgeRecall) delete truce[rival];
        if (truce[rival] != null) {
          if (!areAllied(turnContext, idx, rival)) offerATreat(input, idx, rival);
          return;
        }
        if (areAllied(turnContext, idx, rival)) {
          theDeclarationsOf(idx)[rival] = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;
          return;
        } // the grudge remembered
      }
      // R-043 (B-17k2, the maintainers' answer of 30 November): the bot weighs a Treat by its own realm's relation with
      // the rival, as its Diplomacy card shows it, and takes no account of the rival's alliances with other realms:
      // an alliance is told only to the two realms in it.
      if (botAlignFriendly(input, rival)) {
        if (!_grudge && !areAllied(turnContext, idx, rival)) offerATreat(input, idx, rival);
        return;
      }
      // 2026-09-29 (Toby): an ally of any alignment is kept faith with; otherwise war and peace are
      // a JUDGEMENT (botWarAssess) — strength, a prize on the border, opportunity, expansion first,
      // other wars, temper — not automatic on contact.
      if (areAllied(turnContext, idx, rival)) return;
      // R-043 (B-17h1): the peace offered is the one the bot's realm report lists, an overture of peace from that rival
      // received last turn and unanswered (the Diplomacy card's "Offered peace last turn"), never a Treat sent with this
      // turn's orders (a human's, or another bot's in this same pass), which a player in its seat learns of next turn.
      const _wa = botWarAssess(input, rival, {
        offeredPeace: (itsRecord._overturesIn ?? []).some(
          (o) => o.from === rival && o.kind === THE_DIPLOMACY_LADDER.theOverturesKinds.ofPeace,
        ),
      });
      if (_wa.decision === 'war' && !areEnemies(turnContext, idx, rival))
        theDeclarationsOf(idx)[rival] = THE_DIPLOMACY_LADDER.aWarIsDeclaredAs;
      else if (_wa.decision === 'peace' && !_grudge && areEnemies(turnContext, idx, rival))
        offerATreat(input, idx, rival);
    });
  });
}

// ── THE GRUDGE, RECORDED ────
// A human realm's declaration of war on a bot it has met (the war the resolution reads) is remembered on the bot's own
// record (botGrudges), once, after the grudges it holds already, in realm order. resolveTurn calls it once the bots have
// declared, just before diplomacy is resolved, so the bot's declarations of this turn are made without it: its realm
// learns of the war from the Chronicle at the turn's end, as a player in its seat would (R-043; a maintainer's answer
// of 30 November). It does nothing while Safe Start holds.
export function theBotsRememberEachHumanRealmsWarOnThemOnceTheyHaveDeclared(
  turnContext: Pick<TurnContext, 'G' | 'diploDeclarations' | '_botPlayerIdx'>,
) {
  // the turn calls it with its context, not through the plan: B-17cj's helpers' part gives it the inputs
  const { G, diploDeclarations, _botPlayerIdx } = turnContext;
  const players: readonly (ARealmsRecord | null | undefined)[] = asItsGuardReadsIt(G.players) ?? [];
  if (safeStartLocked(G, G.turn)) return; // SAFE START: no war is declared before Turn SAFE_START_TURN
  Object.keys(diploDeclarations).forEach((k) => {
    const from = Number(k);
    if (!Number.isInteger(from) || _botPlayerIdx.has(from)) return; // human declarations only
    const decl = diploDeclarations[from] ?? {};
    Object.keys(decl).forEach((k2) => {
      const to = Number(k2);
      if (
        decl[k2] !== THE_DIPLOMACY_LADDER.aWarIsDeclaredAs ||
        !_botPlayerIdx.has(to) ||
        !realmHasMet(turnContext, from, to)
      )
        return;
      const bp = players[to];
      if (!bp) return;
      if (!Array.isArray(bp.botGrudges)) bp.botGrudges = [];
      if (!bp.botGrudges.includes(from)) bp.botGrudges.push(from);
    });
  });
}
