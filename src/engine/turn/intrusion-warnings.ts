import {
  enemyCharVisibleTo,
  theBandOfAnArmysSize,
} from '../sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';
import { theSightContextOfARealmAsTheTurnRuns } from '../sight/the-provinces-a-realm-has-in-sight-now-and-those-it-has-visited.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from './events-and-their-audiences.ts';
import type { TurnContext } from './context.ts';

// ── INTRUSION WARNINGS ────
// After each phase, the warnings a realm gets of enemy heroes in its land or beside its own heroes, each one its map
// would show (R-182: the sight rule, enemyCharVisibleTo, on the phase's positions and the provinces it has spied so far,
// with its watch-fires, the sight its allies share and the ancestors' watch: Invisibility, a mist and a lone lurker's
// spotting roll hide him; a province spied beside his shows him). It takes the turn's context first
// (src/engine/turn/context.ts): the state, the seasons' names and the turn's warnings so far (_intrusionAcc), which
// flushIntrusionNotifications (below) writes into the log after the phases, each line a fact
// (the-facts-the-intrusion-warnings-lines-record.ts), its words written in the views.
// ── INTRUSION NOTIFICATIONS ────
// After each phase resolves, scan for situations where players need to be notified about things
// happening in their territory or in provinces where their heroes are present.
export function generateIntrusionNotifications(turnContext: TurnContext, ph: number) {
  const { _intrusionAcc, G } = turnContext;
  const characters = asItsGuardReadsIt(G.characters) ?? [];
  G.players.forEach((targetPlayer, targetPi) => {
    const targetOwnedProvs = new Set(targetPlayer.provinces);
    const targetCharProvs = new Set(characters.filter((c) => c.player === targetPi && c.alive).map((c) => c.location));
    const targetKnownProvs = new Set([...targetOwnedProvs, ...targetCharProvs]);
    // what its map would show as the phase ends (R-182), the spotting roll made for the report's turn (R-428)
    const itsSight = theSightContextOfARealmAsTheTurnRuns(G, targetPi, { theAncestorsWatchCounts: true });

    // Check every other player's characters
    G.players.forEach((actingPlayer, actingPi) => {
      if (actingPi === targetPi) return;
      const actingChars = characters.filter((c) => c.player === actingPi && c.alive);
      actingChars.forEach((ac) => {
        const acProv = G.world.provinces[ac.location];
        if (!acProv) return;
        const inOwnedProv = targetOwnedProvs.has(ac.location);
        // R-182: only a hero its map would show: not one under Invisibility, nor one a mist hides, nor a lone enemy
        // lurking in its land whom its people fail to spot (the same roll the report makes for this hero, province and
        // turn: R-428); a lurker beside a province it spied this turn is shown, whatever the roll
        if (!enemyCharVisibleTo(G, targetPi, ac, itsSight)) return;
        const inKnownProv = targetKnownProvs.has(ac.location);
        if (!inKnownProv) return; // target doesn't know about this province

        // the same rough size the map gives, whatever the watcher's Spy (a maintainer's decision of 15 October 2026)
        const forceDesc = theBandOfAnArmysSize((asItsGuardReadsIt(ac.armies) ?? []).length);

        // Accumulate the sighting; a single consolidated line per (target, hero, province) is
        // emitted after the turn resolves (see flushIntrusionNotifications). actor is left null
        // on the eventual log so the spotted (intruding) player never receives the owner's line.
        const branch = inOwnedProv ? 'own' : 'known';
        const key = `${String(targetPi)}|${String(ac.id)}|${String(ac.location)}|${branch}`;
        let rec = _intrusionAcc.get(key);
        if (!rec) {
          rec = {
            targetPi,
            branch,
            actingName: actingPlayer.name,
            acName: ac.name,
            provName: acProv.name,
            provId: ac.location,
            phases: [],
            forceByPhase: {},
          };
          _intrusionAcc.set(key, rec);
        }
        if (!rec.phases.includes(ph)) rec.phases.push(ph);
        rec.forceByPhase[ph] = forceDesc;
      });
    });

    // (Wandering hero sightings are reported once at end of turn in the Intelligence
    // section's "Wandering Heroes" list — no need to log each phase's movement here.)
  });
}

export function flushIntrusionNotifications(turnContext: TurnContext) {
  const { SEASONS, _intrusionAcc } = turnContext;
  _intrusionAcc.forEach((rec) => {
    const s = [...rec.phases].sort((a, b) => a - b);
    const lastPh = s[s.length - 1];
    // Each line is a fact (the-facts-the-intrusion-warnings-lines-record.ts): the phases he was seen in
    // and each one's name (as SEASONS reads it), each force size seen and the last (as forceByPhase reads it: none for
    // no phase); its words are written in the views.
    if (rec.branch === 'own') {
      emit(turnContext, {
        type: 'combat',
        fact: {
          kind: "an enemy hero is spotted in a province of the realm's own",
          heroName: rec.acName,
          realmName: rec.actingName,
          provinceName: rec.provName,
          phases: s,
          seasonNames: s.map((p) => SEASONS[p]),
          sizesSeen: [...new Set(s.map((p) => rec.forceByPhase[p]))],
          lastSize: lastPh === undefined ? undefined : rec.forceByPhase[lastPh],
        },
        audience: { actor: null, realms: [rec.targetPi] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: rec.provId,
      });
    } else {
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a hero of another realm shares a province with the realm's forces",
          heroName: rec.acName,
          realmName: rec.actingName,
          provinceName: rec.provName,
          phases: s,
          seasonNames: s.map((p) => SEASONS[p]),
          sizesSeen: [...new Set(s.map((p) => rec.forceByPhase[p]))],
          lastSize: lastPh === undefined ? undefined : rec.forceByPhase[lastPh],
        },
        audience: { actor: null, realms: [rec.targetPi] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: rec.provId,
      });
    }
  });
}
