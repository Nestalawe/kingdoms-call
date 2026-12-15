# R-401: Every fight between two heroes can take a captive when the Neutral hero strikes the other down

- **Decided:** 2026-12-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 350 (B-09l's plan, 15 December 2026): Which fights take a captive? Answer: option 2.
- **Enforced by:** [`ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him`](../../tests/unit/ransom-a-neutral-hero-takes-the-hero-he-strikes-down-captive-instead-of-slaying-him.test.ts)

A hero set to take captives takes his foe alive instead of slaying him in every fight between two heroes (R-269's list): a battle's duel, an Encounter, a Challenge, a pursuit, an ambush laid from Defend, a caught thief's brawl and a Charm's fight, when he is the one who strikes the other down. An assassin's blade, an archer's volley and a lair take no captive.

Example: a Brackmoor hero Encounters a Hollowmere hero and strikes him down: the Hollowmere hero is taken captive, not slain.

**Note (B-09l review):** a captive is no free hero while he is held: he gives no order, not even the Defend a hero with no orders keeps; he keeps no watch and lays no ambush; he gives his realm no sight and meets no realm through what he sees; he is no one's companion and has none. The other realms see him held, and no order names him. Taken at sea, his companies are dispersed as a fallen hero's are at sea; they never march ashore.

In the maintainer's words: "Go, as recommended, otherwise with these choices: 344: 3, 345: 2, 350: 2, 351: 2, 353: 2"
