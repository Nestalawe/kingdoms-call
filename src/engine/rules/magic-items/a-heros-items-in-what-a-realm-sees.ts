// The magic items' effects at the stage "visibility: a hero's items hide his face"; the items' runner
// (the-registry-of-magic-item-effects.ts) finds which effects a hero's active items carry and asks each, in the stage's
// order.
import type { MagicItemEffectSlug } from '../../../content/magic-item-effects-their-names-numbers-and-words.ts';
import type { TheStagesOfEachHookPoint } from '../the-registry-of-content-effects.ts';

type WhatARealmSees = TheStagesOfEachHookPoint['visibility'];

// Cloak of Many Faces: his face is hidden.
export const A_HEROS_ITEMS_HIDE_HIS_FACE = {
  'cloak-of-many-faces': () => true,
} satisfies Partial<Record<MagicItemEffectSlug, WhatARealmSees["a hero's items hide his face"]>>;
