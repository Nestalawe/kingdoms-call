# R-570: A Good realm's watch-fires show every general and every local chieftain, not only enemies at war

- **Decided:** 2026-12-30, a maintainer
- **Status:** Confirmed
- **Source:** The owner's twelve updates (30 December 2026), item 1: whom do a Good realm's watch-fires show? Answer: every general, not only those of realms at war with it, and local chieftains too, but only in a province the realm has already seen.
- **Enforced by:** [`watch-fires-a-good-realm-sees-each-enemy-hero-leading-companies-within-2-of-its-land-where-it-has-been`](../../tests/unit/watch-fires-a-good-realm-sees-each-enemy-hero-leading-companies-within-2-of-its-land-where-it-has-been.test.ts), [`the-rulebooks-say-a-good-realms-watch-fires-show-enemy-heroes-leading-companies-within-2-of-its-land`](../../tests/static/the-rulebooks-say-a-good-realms-watch-fires-show-enemy-heroes-leading-companies-within-2-of-its-land.test.ts)

A Good realm sees every hero of any other realm, and every local chieftain, who leads companies in a province as far
as 2 provinces from its land, if the realm has seen that province before. Whether the hero's realm is at war with it,
neutral or allied makes no difference. A province in the fog of war shows nothing, as before. This changes
[R-274](R-274-a-good-realms-watch-fires-show-each-hero-of-a-realm-at-war-with-it-leading-companies-within-2-of-its-land-where-it-has-been.md),
which showed only the heroes of realms at war with it.

**What it shows of each:**

- A hero of a realm it has met: his name, his realm, the rough size of his host, and his best skill as his fame tells it.
- A hero of a realm it has not met: what the border sight shows today
  ([R-259](R-259-another-realms-hero-leading-armies-next-to-your-land-is-seen-with-his-hosts-rough-size.md)), and no skill.
  Seeing him doesn't count as meeting his realm.
- A local chieftain: his name and the rough size of his host, as at the border
  ([R-477](R-477-a-local-chieftain-leading-a-host-next-to-your-land-is-seen-with-his-hosts-rough-size.md)). His chance to
  slip by unseen doesn't hide a host. **Builder's reading:** no best skill, as R-477 shows none.

**Who stays unseen:** a hero or chieftain travelling alone, a wandering hero, a host Hidden Paths hides
([R-361](R-361-hidden-paths-hides-the-kings-host-only-from-the-border-sight-and-the-watch-fires.md)) and a host in a Pagan
realm's mist ([R-382](R-382-the-mist-hides-every-host-at-and-beside-the-realms-sites-from-realms-not-its-allies.md)).

**What it feeds:** as R-274's sight does: the map, the report's sightings, the heroes an Encounter order can name (never a
chieftain), and the computer realms' view. An ally still shares only its sight of a realm both are at war with and have
met ([R-276](R-276-a-good-realm-and-its-ally-share-their-sight-of-a-realm-both-are-at-war-with-and-have-met.md)).

Example: Queen Isolde's Good realm is at peace with Lord Kestrel, whom she has met. He marches seven companies into the
hills two provinces from her border fort, where her scouts rode last spring. Her map shows him there with a sizeable
host, legendary for Melee. Chieftain Oskar and his four companies camp in the next valley: her map shows him with a
modest band. In the marsh beyond, where none of hers has been, she sees nothing.

In the maintainer's words: "watch fires should only be able to see heroes and chieftains if they have already seen the
province - it should not reveal anything in fog of war provinces"
