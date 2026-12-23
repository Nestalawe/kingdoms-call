# R-041: Every modifier first, pre-battle damage last

- **Decided:** 2026-09-24, a maintainer
- **Status:** Confirmed
- **Source:** Recorded in PR #84 (P0-12), from before the game moved to this repository.
- **Enforced by:** no test yet

A battle side's strength is worked out in order: units, then command, then whole-force modifiers; only then is pre-battle damage (volleys, battle magic, strikes, flak) taken off, never below 25% of that figure; then the battle lines. Terror is a modifier (×0.9 a stack), not damage. Psychic Blast, Curse and Telekinetic Storm still change a modifier, not strength.
