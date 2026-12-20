// ── Whether a spell's mark must stand in the caster's province (plan P1-11c2) ────
// The engine's rules of a hero, an army, an item, a level or a number, never the world, live in this folder
// (src/engine/rules-on-plain-values/): its files import only src/content and each other, so the player portal can share
// them (P1-11a). These are the four checks of the Cast Spell order the order form makes too (its target field lists a
// mark from the caster's province only, none of a charmed hero's lord's heroes for a hostile spell, and an ally's heroes
// for a friend's spell; the Use Item form names no one for a spell an item casts on its wearer only), read from the
// spell's row in the content (src/content/spell-effects-their-names-numbers-and-words.ts). The spells' registry asks
// each (src/engine/rules/spells/the-checks-the-cast-spell-order-makes-of-a-spell.ts), and so does the form's target
// field (spellSecondaryHtml, in src/ui/player/titles.ts), through src/shared/ (P1-11c4): so the player page
// loads the rows' file too. The tables the form offers are beside it
// (spells-the-order-form-offers-each-school-aim-and-mastery-level.ts).
import {
  SPELL_EFFECTS_THE_REGISTRY_HOLDS,
  type ASpellAsItsTextsWriteIt,
} from '../../content/spell-effects-their-names-numbers-and-words.ts';

/** Whether the hero the spell named is aimed at must stand in the caster's own province, as its row in the content
 *  says (`asAnOrder.itsMarkMustStandInTheProvince`): one who has left is refused before the cast roll. A spell aimed at
 *  a province, Resurrect (its body's own rule), Clairvoyance (a scry from afar) and a name with no row need none. */
export function theMarkOfThisSpellMustStandInTheCastersProvince(theSpellsName: string): boolean {
  const everyRow: readonly ASpellAsItsTextsWriteIt[] = Object.values(SPELL_EFFECTS_THE_REGISTRY_HOLDS);
  const row = everyRow.find((r) => r.name === theSpellsName);
  return row?.asAnOrder?.itsMarkMustStandInTheProvince === true;
}

/** Whether a hero charmed from an enemy realm refuses to aim the spell named at his own lord's heroes, as its row in
 *  the content says (`asAnOrder.aCharmedHeroWillNotTurnItOnHisLord`): the spells' registry asks it for the Cast Spell
 *  order's check, and the order form's target field leaves his lord's heroes off its list. A name with no row: he aims
 *  it as any hero would. */
export function whetherACharmedHeroWillNotTurnThisSpellOnHisLord(theSpellsName: string): boolean {
  const everyRow: readonly ASpellAsItsTextsWriteIt[] = Object.values(SPELL_EFFECTS_THE_REGISTRY_HOLDS);
  const row = everyRow.find((r) => r.name === theSpellsName);
  return row?.asAnOrder?.aCharmedHeroWillNotTurnItOnHisLord === true;
}

/** Whether the spell named may be cast on a hero of an allied realm as a friend's spell, as its row in the content says
 *  (`asAnOrder.itsMarkMayBeAnAllysHero`, R-480): the spells' registry asks it for the Cast Spell order (a Vanish or a
 *  Veil never turns it aside), and the order form's target field lists the allies' heroes beside the caster. A name
 *  with no row: no. */
export function theMarkOfThisSpellMayBeAnAllysHero(theSpellsName: string): boolean {
  const everyRow: readonly ASpellAsItsTextsWriteIt[] = Object.values(SPELL_EFFECTS_THE_REGISTRY_HOLDS);
  const row = everyRow.find((r) => r.name === theSpellsName);
  return row?.asAnOrder?.itsMarkMayBeAnAllysHero === true;
}

/** Whether a spell item (Use Item) casts the spell named on its wearer only, whatever hero the order names, as its row
 *  in the content says (`asAnOrder.anItemCastsItOnItsWearerOnly`, R-480): the spells' registry asks it for the Cast
 *  Spell order, and the Use Item form names no hero for it. A name with no row: the item casts it as the spell is
 *  cast. */
export function anItemCastsThisSpellOnItsWearerOnly(theSpellsName: string): boolean {
  const everyRow: readonly ASpellAsItsTextsWriteIt[] = Object.values(SPELL_EFFECTS_THE_REGISTRY_HOLDS);
  const row = everyRow.find((r) => r.name === theSpellsName);
  return row?.asAnOrder?.anItemCastsItOnItsWearerOnly === true;
}
