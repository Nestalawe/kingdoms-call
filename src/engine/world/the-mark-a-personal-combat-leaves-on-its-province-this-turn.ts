// The mark a personal combat leaves on its province this turn (B-17ct: a rule of the turn, which the orders, the
// pursuits and the ride-outs write; it was in src/engine/bots/intel.ts, and no bot reads it).

// ── PERSONAL-COMBAT PROVINCE MARKER ────
// _hadBattleThisTurn drives the map's RED crossed swords and is for ARMY battles only. A personal
// combat — a duel (ambush, pursuit, thief caught in the act, a Challenge), a lair/monster
// encounter, or an assassination attempt — now paints a PURPLE pair of swords instead. Unlike a
// field battle, which the whole neighbourhood sees, a duel is a private affair: we record WHICH
// PLAYERS were in it and the per-player report only sets hadCombat for those realms, so a covert
// ambush never advertises itself to a bystander who happens to have the province explored. Cleared
// with the battle flags at the end of the turn.
export function markProvinceCombat(
  prov: { _combatPlayersThisTurn?: number[] | undefined } | null | undefined,
  players: readonly (number | null | undefined)[] | null | undefined,
) {
  if (!prov) return;
  const arr = prov._combatPlayersThisTurn ?? (prov._combatPlayersThisTurn = []);
  (players ?? []).forEach((pi) => {
    if (pi != null && !arr.includes(pi)) arr.push(pi);
  });
}
