// The magic items' effects at the stages "turnEnd: a hero's items add to the realm's tax" and the six of "orderOutcome"
// (the spell charm's power and the Phylactery's sure cast): each with its numbers from the content's row, or the held
// copy's own where the copy carries them (so an old save's copy keeps its numbers); the items' runners
// (the-registry-of-magic-item-effects.ts) find which effects a hero's items carry and apply them, in each stage's
// order.
import { MAGIC_ITEM_EFFECTS_THE_REGISTRY_HOLDS as ROWS } from '../../../content/magic-item-effects-their-names-numbers-and-words.ts';
import type { MagicItemEffectSlug } from '../../../content/magic-item-effects-their-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type TheTurnsEnd = TheStagesOfEachHookPoint['turnEnd'];
type AnOrdersOutcome = TheStagesOfEachHookPoint['orderOutcome'];

export const A_HEROS_ITEMS_ADD_TO_THE_REALMS_TAX = {
  // Ring of Wealth and its kin: the copy's own bonus, in gold.
  'tax-bonus': (theItem) => ({ gold: Number(theItem.effect?.bonus) }),
  // Merchant's Ledger and its kin: gold for each province the realm holds.
  'tax-per-province': () => ({ goldForEachProvince: ROWS['tax-per-province'].numbers.goldForEachProvince.value }),
} satisfies Partial<Record<MagicItemEffectSlug, TheTurnsEnd["a hero's items add to the realm's tax"]>>;

// Crystal Orb: the Spy order succeeds without a roll.
export const A_SPYS_SURE_SUCCESS = {
  'crystal-orb': () => true,
} satisfies Partial<Record<MagicItemEffectSlug, AnOrdersOutcome["a spy's sure success"]>>;

// Philosopher's Lens: exploring reveals one more lair the map hasn't reached.
export const A_LAIR_REVEALED_WHEN_EXPLORING = {
  'philosophers-lens': () => true,
} satisfies Partial<Record<MagicItemEffectSlug, AnOrdersOutcome['a lair revealed when exploring']>>;

export const A_RESTS_HEAL = {
  // Iron Heart Talisman: a tenth of his maximum hit points more, rounded.
  'iron-heart-talisman': (facts) =>
    Math.round(facts.hisMaximumHp * ROWS['iron-heart-talisman'].numbers.theShareOfMaximumHpHealed.value),
} satisfies Partial<Record<MagicItemEffectSlug, AnOrdersOutcome["a rest's heal"]>>;

export const AN_ITEMS_POWER_USED = {
  // Philosopher's Stone: used, every unit of the realm rises a quality tier but a skeletal one (R-191).
  'philosophers-stone': () => 'every unit of the realm rises a quality tier',
  // A spell charm (Phial of the Dawn and its kin): used, it casts the spell it holds.
  'a-spell-charm': () => 'it casts the spell it holds',
} satisfies Partial<Record<MagicItemEffectSlug, AnOrdersOutcome["an item's power used"]>>;

// Wailing Phylactery: the first Necromancy spell its bearer casts each turn cannot fail (the school is the
// item's word, as its texts write it: no number).
export const A_SPELLS_CAST_CANNOT_FAIL = {
  'wailing-phylactery': (facts) => facts.theSpellsSchool === 'necromancy' && !facts.hisSureCastIsSpentThisTurn,
} satisfies Partial<Record<MagicItemEffectSlug, AnOrdersOutcome["a spell's cast cannot fail"]>>;
