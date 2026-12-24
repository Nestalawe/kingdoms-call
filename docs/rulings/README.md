# Rulings

The maintainers' decisions about how the game works, one file each. **Read the ruling before changing a rule it covers**,
and don't "fix" something a ruling says is deliberate without a fresh ruling.

A ruling is a decision about the game players experience: combat, magic, movement, the economy, what a report
shows, who can read what. Not here: how we work (`CLAUDE.md`), the numbers bots are tuned with (code comments
beside the bot code), and [the decisions on how the work runs](../decisions/README.md).

## Status

- **Confirmed:** a maintainer decided it; the source says where.
- **Decided, not built:** a maintainer decided it, and the game doesn't do it yet. The file's **Note:** says
  "not yet built", and what is left. Building it is a row of [the backlog](../backlog/README.md); the pull request that
  builds it sets **Confirmed** and names its tests under **Enforced by**.
- **To confirm:** it's how the game works today, but the call was an agent's judgement, or the record doesn't say
  a maintainer made it.
- **Superseded:** a later ruling replaced it (the file names which). Kept as the record.
- **(open question)** in the index: the ruling stands, with one point the maintainers haven't settled, written under **Open:**
  in the file.

## The maintainers: confirming the list (once)

Read the index below. For each ruling, either it stands (say nothing), or tell us what's wrong. The **To confirm**
rows and the **open questions** come first. Your answers go into the files, in one pull request.

## Adding a ruling

**An answer becomes a ruling at once.** When a maintainer answers a question, the next pull request adds the ruling,
with the status **Decided, not built**, and takes the question out of
[the questions file](../questions-for-the-maintainers.md). Building it is a row of [the backlog](../backlog/README.md).
A pull request that adds a ruling and builds it too (a batch item a maintainer answered on the way) sets **Confirmed**
at once.

1. A new file `R-NNN-short-name.md`, the next number, in this shape:

   ```
   # R-NNN: <the rule, as a title>

   - **Decided:** <date>, a maintainer
   - **Status:** Decided, not built
   - **Source:** Question <N>: <the question, in one line>? Answer: <the answer>.
   - **Enforced by:** no test yet

   <the rule, in plain words, for a future agent>

   **Note:** Decided, not yet built.

   In the maintainer's words: "<the answer, if one was written>"
   ```

2. A row in the index below, in its topic's group (one group only). If the row doesn't fit the index's budget
   (`tests/the-docs-budgets.json`), the same pull request first splits the index into one file a topic, its
   groups as they stand, each with a budget (a maintainer's answer, 23 December 2026); it never raises the budget.
3. If it changes an earlier ruling, mark that one **Superseded** and name the new one in it.

The tests that hold a ruling are named in its own file, under **Enforced by**; the index doesn't repeat them.
`npm test`'s `rulings` check keeps the files and the index in step, checks that every test named under
**Enforced by** exists and runs in `npm test`, and that a ruling is **Decided, not built** exactly when its Note says
"not yet built".

## Sources

- **PR #N**: this repo's pull requests, from the cutover on 8 October 2026. A ruling from before the cutover cites
  PR #84 (P0-12), which recorded it here; its own text is the rule.
- **Decision D-NN**: a maintainer's answers, one line each in [the decisions](../decisions/README.md); the source
  gives the question in one line, then the answer.
- **Question N**: a question a maintainer answered, numbered in [the questions file](../questions-for-the-maintainers.md)'s
  series; the source gives the question in one line, then the answer.

## Index

Grouped by topic, each ruling in one group, each group in the order of its numbers. To find a ruling by its
number, search for it: `R-NNN`.

### The world: its making, its lairs and its guardians

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-001](R-001-lairs-near-home.md) | Lairs near home: 60% Weak, 30% Moderate, 10% Powerful | 2026-09-14 | Confirmed |
| [R-011](R-011-guardians-use-items-by-type.md) | Guardians use hoard items by their kind only | 2026-09-21 | Confirmed |
| [R-018](R-018-world-generation-guarantees.md) | What every new world guarantees | 2026-09-21 | Confirmed |
| [R-051](R-051-item-tiers-by-role.md) | What each lair grade holds | 2026-09-24 | Confirmed |
| [R-052](R-052-item-effects-spread.md) | Nearby lairs do not repeat an item's effect | 2026-09-26 | Confirmed |
| [R-057](R-057-capitals-far-apart.md) | Capitals as far apart as the map allows | 2026-09-27 | Confirmed |
| [R-072](R-072-guardian-strength.md) | Guardian hit points by grade | 2026-09-29 | Confirmed |
| [R-077](R-077-guardian-melee.md) | Guardian melee grows by grade | 2026-10-08 | Superseded |
| [R-079](R-079-guardian-traits.md) | A guardian never resists and is weak to the same thing | 2026-10-08 | Confirmed |
| [R-108](R-108-lairs-unique-per-province.md) | One lair per name and one of each guardian per province | 2026-10-13 | Confirmed |
| [R-157](R-157-a-lair-beast-talked-down-by-parley-counts-as-pacified.md) | A lair beast talked down by parley counts as pacified, not slain | 2026-11-05 | Confirmed |
| [R-196](R-196-garreth-keeps-the-sure-skill-of-the-creed-he-was-first-dealt.md) | Garreth keeps the sure skill of the creed he was first dealt | 2026-11-22 | Confirmed |
| [R-227](R-227-a-pagan-home-borders-a-ritual-site-where-the-map-allows.md) | A Pagan home borders a ritual site where the map allows | 2026-12-05 | Confirmed |
| [R-252](R-252-a-new-worlds-wild-beasts-are-dealt-as-evenly-as-the-map-allows.md) | A new world's wild beasts are dealt as evenly as the map allows | 2026-12-07 | Confirmed |
| [R-253](R-253-wild-provinces-are-spread-out-and-two-of-a-kind-never-touch.md) | Wild provinces are spread out, and two of a kind never touch | 2026-12-07 | Confirmed |
| [R-350](R-350-every-humanoid-province-of-a-new-world-holds-none-one-or-two-graves.md) | Every humanoid province of a new world holds none, one or two graves | 2026-12-13 | Confirmed |
| [R-437](R-437-a-beaten-guards-survivors-turn-mercenary-under-any-victor.md) | A beaten guard's survivors turn mercenary under any victor | 2026-12-18 | Confirmed |
| [R-438](R-438-a-hero-beaten-back-from-a-lair-takes-no-parting-blow.md) | A hero beaten back from a lair takes no parting blow | 2026-12-19 | Confirmed |
| [R-441](R-441-a-druidic-or-evil-homes-wild-neighbour-wins-over-a-wild-province-of-its-kind-further-out.md) | A Druidic or Evil home's wild neighbour wins over a wild province of its kind further out | 2026-12-19 | Confirmed |
| [R-496](R-496-no-lair-is-called-a-barrow.md) | No lair is called a Barrow; guardians and items keep their names | 2026-12-21 | Confirmed |
| [R-498](R-498-a-new-worlds-humanoid-provinces-but-the-capitals-start-with-no-mercenary-band-or-one.md) | A new world's humanoid provinces, but the capitals, start with no mercenary band or one | 2026-12-21 | Confirmed |
| [R-499](R-499-the-mercenary-bands-a-world-starts-with-behave-like-any-band-from-turn-1.md) | The mercenary bands a world starts with behave like any band from turn 1 | 2026-12-21 | Confirmed |
| [R-500](R-500-a-home-never-holds-a-ritual-site-or-a-barrow.md) | A home never holds a ritual site or a barrow | 2026-12-21 | Confirmed |
| [R-501](R-501-ritual-sites-go-in-a-fifth-of-the-land-spread-out-and-never-side-by-side.md) | Ritual sites go in a fifth of the land, spread out, and never side by side | 2026-12-21 | Confirmed |
| [R-502](R-502-barrows-go-in-a-fifth-of-the-land-spread-out-and-never-side-by-side.md) | Barrows go in a fifth of the land, spread out, and never side by side | 2026-12-21 | Confirmed |
| [R-503](R-503-a-ritual-site-and-a-barrow-may-share-a-province-or-stand-side-by-side.md) | A ritual site and a barrow may share a province, or stand side by side | 2026-12-21 | Confirmed |

### Running games, and the rules' copies

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-094](R-094-new-units-in-running-games.md) | New units reach running games through capitals only | 2026-10-11 | Confirmed |
| [R-145](R-145-new-games-keep-the-guardian-tables-hp-and-running-games-keep-theirs.md) | New games' guardians have the guardian table's HP; running games keep theirs | 2026-10-31 | Confirmed |
| [R-177](R-177-rule-changes-reach-running-games.md) | Rule changes reach running games | 2026-11-15 | Confirmed |
| [R-198](R-198-an-item-the-turns-re-stamp-rewrote-keeps-its-names-power.md) | An item the turn's re-stamp rewrote keeps its name's power | 2026-12-05 | Confirmed |
| [R-217](R-217-a-province-the-old-part-sea-fault-left-as-plains-turns-back-to-sea.md) | A province the old Part Sea fault left as "plains" turns back to sea | 2026-12-05 | Confirmed |
| [R-446](R-446-where-a-copy-of-a-rule-differs-from-the-turn-the-turn-is-the-rule.md) | Where a copy of a rule differs from the turn, the turn is the rule | 2026-11-22 | Confirmed |
| [R-457](R-457-every-true-copy-of-a-catalogue-row-takes-its-rows-words-at-the-turns-start.md) | Every true copy of a catalogue row takes its row's words at the turn's start | 2026-12-19 | Confirmed |
| [R-497](R-497-running-games-keep-their-worlds-lairs-names-ritual-sites-and-barrows.md) | Running games keep their worlds: lairs' names, ritual sites and barrows | 2026-12-21 | Confirmed |

### The economy: tax, gold, wages and discoveries

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-012](R-012-research-choice-of-two.md) | Research offers a choice of two discoveries | 2026-09-21 | Confirmed |
| [R-013](R-013-mounted-couriers-removed.md) | Mounted Couriers removed | 2026-09-21 | Confirmed |
| [R-015](R-015-wealth-bands.md) | Wealth bands, and no land province below tax 2 | 2026-09-21 | Confirmed (open question) |
| [R-016](R-016-starting-treasury.md) | Every realm starts with 20 gold | 2026-09-21 | Confirmed |
| [R-026](R-026-sage-discoveries-balance.md) | Sage discoveries: each one unique, none weak or strong | 2026-09-22 | Confirmed (open question) |
| [R-037](R-037-research-into-a-spent-field.md) | Research into a spent field turns to another | 2026-09-23 | Confirmed |
| [R-050](R-050-bonus-tax-gold-cap.md) | Bonus tax gold is capped at 5% of base tax | 2026-09-24 | Confirmed (open question) |
| [R-059](R-059-sage-level-8.md) | Sage level 8 adds 1 tax a discovery | 2026-09-27 | Confirmed |
| [R-140](R-140-messenger-birds-is-retired.md) | Messenger Birds is retired | 2026-10-31 | Confirmed |
| [R-172](R-172-a-company-under-the-host-leader-still-pays-at-least-1-gold.md) | A company the Host-Leader leads still pays at least 1 gold | 2026-11-15 | Confirmed |
| [R-226](R-226-research-breakthrough-may-land-a-discovery-of-the-hidden-fields.md) | Research Breakthrough may land a discovery of the hidden fields | 2026-12-05 | Decided, not built |
| [R-236](R-236-a-realm-that-already-knows-its-picked-lead-is-told-so.md) | A realm that already knows its picked research lead is told so | 2026-12-05 | Confirmed |
| [R-432](R-432-a-sage-of-level-8-raises-the-tax-only-of-a-province-his-realm-holds.md) | A Sage of level 8 raises the tax only of a province his realm holds | 2026-12-18 | Confirmed |

### The armies: units, fleets, beasts and recruiting

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-025](R-025-every-coast-builds-a-fleet.md) | Every humanoid coastal province can build its race's fleet | 2026-09-21 | Confirmed |
| [R-033](R-033-garrisons-recruit-and-drill.md) | Garrison troops muster into the garrison and drill themselves | 2026-09-23 | Confirmed |
| [R-047](R-047-two-recruits-at-home.md) | Two recruits a season only in your founding capital | 2026-09-24 | Confirmed (open question) |
| [R-088](R-088-five-unit-types.md) | Five unit types | 2026-10-11 | Confirmed |
| [R-093](R-093-winged-riders-are-soldiers.md) | The winged riders are soldiers of their race | 2026-10-11 | Confirmed |
| [R-095](R-095-unit-abilities.md) | Every humanoid unit has a matchup and one more ability | 2026-10-11 | Confirmed (open question) |
| [R-096](R-096-goblins-two-a-turn.md) | Goblin Hordes muster two a turn | 2026-10-11 | Confirmed |
| [R-103](R-103-beast-command.md) | A hero leads at most as many beasts as his Druid level | 2026-10-12 | Confirmed (open question) |
| [R-105](R-105-creature-and-monster-roster.md) | The Creature and Monster roster | 2026-10-13 | Confirmed (open question) |
| [R-106](R-106-beast-abilities.md) | The beasts' battle-line abilities | 2026-10-13 | Confirmed |
| [R-109](R-109-corsairs-retired.md) | The Corsair fleet is gone | 2026-10-15 | Confirmed |
| [R-144](R-144-only-the-human-garrison-holds-the-gate.md) | Only the Human Garrison holds the gate | 2026-10-31 | Confirmed |
| [R-147](R-147-old-corsair-companies-fight-as-plain-fleets.md) | Old Corsair companies fight as plain fleets | 2026-10-31 | Confirmed |
| [R-216](R-216-a-recruit-naming-only-a-band-it-cannot-hire-raises-nothing.md) | A Recruit naming only a band it can't hire raises nothing | 2026-12-05 | Confirmed |
| [R-220](R-220-the-noble-griffons-and-the-galleon-fleet-are-human-for-the-recruiting-discoveries.md) | The Noble Griffons and the Galleon Fleet are Human for the recruiting discoveries | 2026-12-05 | Confirmed |
| [R-225](R-225-a-companys-quality-changes-its-experience-not-its-chance-to-die.md) | A company's quality changes its experience, not its chance to die | 2026-12-05 | Decided, not built |
| [R-436](R-436-dragonfire-breath-strikes-every-enemy-unit.md) | Dragonfire Breath strikes every enemy unit | 2026-12-18 | Confirmed |

### Orders, movement and the sea

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-006](R-006-war-fronts.md) | War fronts: hosts already face to face fight at the end of Spring | 2026-09-19 | Confirmed |
| [R-007](R-007-defend-step.md) | When a Defending general rides out | 2026-09-19 | Confirmed |
| [R-014](R-014-orders-for-a-hero-not-yet-yours.md) | Orders for a hero you mean to hire, raise or charm | 2026-09-21 | Confirmed |
| [R-032](R-032-stranded-at-sea.md) | Stranded at sea | 2026-09-23 | Confirmed |
| [R-040](R-040-raid-the-coast.md) | Raid the Coast and Reaver Crews in a landing | 2026-09-23 | Confirmed |
| [R-058](R-058-naval-retreat-split.md) | A beaten army with ships splits its retreat | 2026-09-27 | Confirmed |
| [R-067](R-067-ships-ashore-hold-the-ground.md) | Ships left ashore contest the province | 2026-09-27 | Confirmed |
| [R-081](R-081-movement-costs.md) | Movement costs of conquest | 2026-10-08 | Confirmed |
| [R-084](R-084-retreats-onto-dry-ground.md) | Retreats never into a flood | 2026-10-09 | Confirmed |
| [R-085](R-085-blank-seasons-defend.md) | Blank seasons count as Defend | 2026-10-09 | Confirmed |
| [R-174](R-174-a-fleet-ordered-to-a-far-coast-lands-as-it-would-next-door.md) | A fleet ordered to a far coast lands as it would next door | 2026-11-15 | Confirmed |
| [R-180](R-180-pick-up-army-takes-only-a-garrison-of-a-province-your-realm-holds.md) | Pick Up Army takes only a garrison of a province your realm holds | 2026-11-15 | Confirmed |
| [R-184](R-184-orders-sent-after-the-turns-deadline-are-refused.md) | Orders sent after the turn's deadline are refused | 2026-10-31 | Confirmed |
| [R-192](R-192-orders-saved-for-an-earlier-turn-and-sent-late-keep-only-their-order-of-heroes.md) | Orders saved for an earlier turn and sent late keep only their order of heroes | 2026-11-15 | Confirmed |
| [R-201](R-201-a-parted-flooded-forest-is-a-retreat-of-last-resort.md) | A parted flooded forest is a retreat of last resort | 2026-12-05 | Confirmed |
| [R-219](R-219-a-column-that-is-itself-pinned-pins-no-other.md) | A column that is itself pinned pins no other | 2026-12-05 | Confirmed |
| [R-250](R-250-a-host-is-turned-back-from-a-province-where-a-neutral-realms-host-stands.md) | A host is turned back from a province where a neutral realm's host stands | 2026-12-07 | Confirmed |
| [R-256](R-256-each-kind-of-kings-order-is-given-once-a-turn.md) | Each kind of king's order is given once a turn | 2026-12-08 | Confirmed |
| [R-429](R-429-a-forced-march-is-a-move-in-every-way-with-its-chance-to-slip-by-a-battle.md) | A Forced March is a Move in every way, with its chance to slip by a battle | 2026-12-18 | Confirmed |

### The battles

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-021](R-021-king-may-run-down-king.md) | Only a king may run down another king | 2026-09-21 | Confirmed |
| [R-034](R-034-tactical-lifts-flyers.md) | Tactical lifts flyers as it lifts land units | 2026-09-23 | Confirmed |
| [R-039](R-039-flying-beasts-at-sea.md) | Flying beasts fight at full strength over the sea | 2026-09-23 | Confirmed |
| [R-041](R-041-battle-timing.md) | Every modifier first, pre-battle damage last | 2026-09-24 | Confirmed |
| [R-063](R-063-ambush-and-shield-fort-against-neutrals.md) | Ambush and Shield Fort work against neutral defenders | 2026-09-27 | Confirmed |
| [R-082](R-082-run-them-down.md) | Run Them Down: no chase, the beaten army is cut down on the field | 2026-10-09 | Confirmed (open question) |
| [R-083](R-083-chase-battle-conquers.md) | A chase battle won conquers the province | 2026-10-09 | Confirmed |
| [R-089](R-089-battle-lines.md) | Battle lines: the front, the flanks and the second line | 2026-10-11 | Confirmed |
| [R-090](R-090-who-faces-whom.md) | Who faces whom | 2026-10-11 | Confirmed |
| [R-091](R-091-scout-and-line-up.md) | The scout's advantage and the line-up | 2026-10-11 | Confirmed |
| [R-092](R-092-volleys-thirty-percent.md) | A volley is 30% of the shooting unit | 2026-10-11 | Confirmed |
| [R-100](R-100-flyers-in-the-woods.md) | Flyers fight at ×0.75 in forest and jungle | 2026-10-12 | Confirmed |
| [R-126](R-126-battle-magic-follows-one-rule-in-every-battle.md) | Battle magic follows one rule in every battle, as between two heroes | 2026-11-02 | Confirmed |
| [R-146](R-146-flak-screen-engages-every-flyer.md) | Flak Screen engages every flyer, beasts too | 2026-10-31 | Confirmed |
| [R-160](R-160-steel-armour-and-military-discipline-read-alike-against-neutral-guards.md) | Steel Armour and Military Discipline work against neutral guards as between heroes | 2026-11-15 | Confirmed |
| [R-161](R-161-a-commander-slain-before-the-battle-takes-his-skills-out-of-it.md) | A commander slain in the duel before a battle takes his skills out of it | 2026-11-15 | Confirmed |
| [R-162](R-162-battle-magic-takes-effect-at-one-moment-in-both-battles.md) | Battle magic takes effect at one moment in both kinds of battle | 2026-11-15 | Confirmed |
| [R-163](R-163-whale-cohorts-may-sink-hulls-on-every-side.md) | Whale Cohorts may sink hulls on every side | 2026-11-15 | Confirmed |
| [R-164](R-164-a-garrison-with-no-hero-fights-with-its-realms-rules.md) | A realm's garrison with no hero fights with its realm's rules, the new alignment abilities included | 2026-11-15 | Confirmed |
| [R-165](R-165-a-stalled-battle-on-a-third-realms-land-leaves-the-province-to-its-owner.md) | A stalled battle on a third realm's land leaves the province to its owner | 2026-11-15 | Confirmed |
| [R-166](R-166-the-rout-rules-work-against-guards-as-between-heroes.md) | The rout rules work against a province's guards as between heroes | 2026-11-15 | Confirmed |
| [R-199](R-199-whale-cohorts-roll-after-both-sides-volleys.md) | Whale Cohorts roll after both sides' volleys | 2026-12-05 | Confirmed |
| [R-200](R-200-a-garrisons-whales-roll-to-sink-an-attackers-ships-too.md) | A garrison's whales roll to sink an attacker's ships too | 2026-12-05 | Confirmed |
| [R-211](R-211-a-commander-slain-in-the-duel-still-leads-his-own-races-companies-freely.md) | A commander slain in the duel still leads his own race's companies freely | 2026-12-05 | Decided, not built |
| [R-439](R-439-the-winner-of-a-stalled-battle-on-an-enemys-province-storms-its-garrison-the-next-phase.md) | The winner of a stalled battle on an enemy's province storms its garrison the next phase | 2026-12-19 | Confirmed |

### Fights between heroes

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-042](R-042-encounter-catch-chance.md) | Catching a quarry with Encounter Character | 2026-09-24 | Superseded |
| [R-054](R-054-melee-damage.md) | A melee blow's damage | 2026-09-26 | Superseded |
| [R-069](R-069-advance-and-strike.md) | A fighter who steps into range strikes in the same action | 2026-09-27 | Confirmed |
| [R-080](R-080-one-blow-cap.md) | No single blow takes more than half a fighter's HP | 2026-10-08 | Superseded |
| [R-107](R-107-duel-stance-refuse.md) | A player's hero refuses duels unless told otherwise | 2026-10-13 | Confirmed (open question) |
| [R-204](R-204-catching-a-quarry-starts-at-70-percent.md) | Catching a quarry starts at 70% | 2026-12-05 | Confirmed |
| [R-205](R-205-a-blows-and-an-arrows-damage-in-a-personal-combat.md) | A blow's and an arrow's damage in a personal combat | 2026-12-05 | Confirmed |
| [R-206](R-206-a-fights-end-rolls-for-melee-after-any-success.md) | A fight's end rolls for Melee after any success | 2026-12-05 | Confirmed |
| [R-248](R-248-no-single-hit-anywhere-takes-more-than-half-a-fighters-hp-and-the-fight-says-so.md) | No single hit, anywhere, takes more than half a fighter's HP, and the fight says so | 2026-12-07 | Confirmed |
| [R-483](R-483-a-hero-who-flees-a-fight-with-another-hero-moves-next-door.md) | A hero who flees a fight with another hero moves next door | 2026-12-21 | Confirmed |
| [R-484](R-484-a-spared-hero-moves-next-door-first-then-goes-home.md) | A spared hero moves next door first, then goes home | 2026-12-21 | Confirmed |

### The heroes: skills, health, death and raising

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-019](R-019-dead-commander-earns-nothing.md) | A commander slain in his own battle earns nothing from it | 2026-09-21 | To confirm |
| [R-023](R-023-experience-routes.md) | How the slow skills are learned in the field | 2026-09-21 | Superseded |
| [R-027](R-027-neutral-hero-growth.md) | Neutral heroes grow slowly and never past 5 | 2026-09-23 | Confirmed |
| [R-028](R-028-resurrect-own-and-unsworn.md) | Resurrect raises only your own fallen and heroes never sworn to another crown | 2026-09-23 | Superseded |
| [R-029](R-029-archery-lifts-missile-units.md) | Archery adds 5% a level to the archers you lead | 2026-09-23 | Confirmed |
| [R-036](R-036-druid-mastery.md) | Druid mastery: skill beyond the minimum strengthens beasts | 2026-09-23 | Confirmed |
| [R-049](R-049-charmed-heroes-and-items.md) | A charmed hero handles no items | 2026-09-24 | Confirmed |
| [R-056](R-056-skills-rise-from-experience.md) | How skills rise from experience | 2026-09-27 | Superseded |
| [R-076](R-076-monarch-grave.md) | A fallen king's body stays where it was laid | 2026-10-08 | Confirmed |
| [R-086](R-086-hp-rolls.md) | Hit-point rolls after a fight | 2026-10-09 | Confirmed |
| [R-181](R-181-a-wandering-hero-charmed-into-service-gives-no-mastery-orders-in-the-turn-of-the-charm.md) | A wandering hero charmed into service gives no mastery orders in the turn of the charm | 2026-11-15 | Confirmed |
| [R-194](R-194-a-hero-always-has-a-maximum-of-hit-points.md) | A hero always has a maximum of hit points | 2026-11-29 | Confirmed |
| [R-207](R-207-how-the-slow-skills-are-learned-in-the-field-naval-only-for-a-fleets-leader.md) | How the slow skills are learned in the field: Naval only for a fleet's leader | 2026-12-05 | Confirmed (open question) |
| [R-222](R-222-a-refused-mastery-attempt-does-not-spend-the-turns-use.md) | A refused mastery attempt doesn't spend the turn's use | 2026-12-05 | Confirmed |
| [R-228](R-228-naval-counts-to-level-5-so-it-lifts-a-commanders-fleets-x2-at-most.md) | Naval counts to level 5, so it lifts a commander's fleets ×2.0 at most | 2026-12-05 | Confirmed |
| [R-261](R-261-a-skill-that-counts-levels-higher-counts-as-an-items-bonus-does.md) | A skill that counts levels higher counts as an item's bonus does | 2026-12-08 | Confirmed |
| [R-427](R-427-a-hero-keeps-the-alignment-part-of-his-wage-however-he-joined.md) | A hero keeps the alignment part of his wage for life, however he joined | 2026-12-18 | Confirmed |
| [R-428](R-428-one-roll-decides-whether-a-lurker-is-found-and-whether-a-hero-learns-spy-from-it.md) | One roll decides whether a lurker is found and whether a hero learns Spy from it | 2026-12-18 | Confirmed |
| [R-485](R-485-any-realm-may-raise-any-fallen-hero-but-a-king.md) | Any realm may raise any fallen hero but a king | 2026-12-21 | Confirmed |
| [R-486](R-486-a-realm-that-slew-a-hero-pays-him-double-while-he-serves-it.md) | A realm that slew a hero pays him double while he serves it | 2026-12-21 | Confirmed |
| [R-487](R-487-the-record-of-who-slew-whom-starts-with-batch-cs-update.md) | The record of who slew whom starts with PR #1117's update | 2026-12-21 | Confirmed |

### The spells and the items

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-010](R-010-skeletal-armies-raise-count.md) | Skeletal Armies raises more with skill | 2026-09-20 | Confirmed |
| [R-017](R-017-charm-resistance.md) | Charm resistance grows 30% per Charm | 2026-09-21 | Confirmed (open question) |
| [R-024](R-024-psychic-blast-lowers-wage.md) | Psychic Blast lowers the victim's wage | 2026-09-21 | Confirmed |
| [R-031](R-031-telekinetic-storm-halves-tactical.md) | Telekinetic Storm halves the Tactical bonus | 2026-09-23 | Confirmed |
| [R-053](R-053-spiritwrack.md) | Spiritwrack silences | 2026-09-26 | Superseded |
| [R-112](R-112-dreamstone-after-doubling.md) | The Dreamstone's round comes after Psychic Blast's doubling | 2026-10-15 | Confirmed |
| [R-113](R-113-spiritwrack-counted-to-five.md) | Spiritwrack counts White to 5 | 2026-10-15 | Confirmed |
| [R-115](R-115-one-cast-chance.md) | One cast chance for everyone, and what raises it | 2026-10-15 | Confirmed |
| [R-119](R-119-invisibility-hides-him-from-enemy-orders.md) | Every enemy order and reaction aimed at a hero whose Invisibility holds misses him | 2026-10-31 | Confirmed |
| [R-120](R-120-the-crown-of-command-counts-everywhere.md) | The Crown of Command counts everywhere, while its wearer stands beside the hero | 2026-10-31 | Confirmed |
| [R-121](R-121-a-curse-spell-reaches-a-commanders-druid-in-battle.md) | A Curse spell halves a commander's Druid in battle too, as it does his Druid mastery | 2026-11-02 | Confirmed |
| [R-123](R-123-the-warlock-casts-one-more-spell-of-his-best-school.md) | The Warlock casts one more spell of his best school each turn, and the order form offers it | 2026-10-31 | Confirmed |
| [R-124](R-124-a-grand-cathedrals-bless-costs-no-casting-slot-on-the-order-form-too.md) | A Grand Cathedral's Bless Province costs no casting slot, on the order form too | 2026-11-02 | Confirmed |
| [R-141](R-141-illusory-terrain-fools-the-intelligence-report-and-the-order-forms-too.md) | Illusory Terrain fools the Intelligence report and the order forms too, as it fools the map | 2026-10-31 | Confirmed |
| [R-143](R-143-the-crown-of-commands-text-says-it-helps-your-realms-characters.md) | The Crown of Command's text says it helps your own realm's characters | 2026-10-31 | Confirmed |
| [R-148](R-148-each-banner-gives-its-own-number.md) | Each banner gives the strength its own text says | 2026-10-31 | Confirmed |
| [R-149](R-149-the-lancers-the-legions-and-the-bowmans-items-name-the-units-the-battle-lifts.md) | The lancer's, the legion's and the bowman's items name every unit the battle lifts | 2026-10-31 | Confirmed |
| [R-150](R-150-the-home-defence-items-say-what-the-battle-does.md) | The home-defence items say what the battle does | 2026-10-31 | Confirmed |
| [R-151](R-151-the-shield-wall-runes-text-says-what-the-battle-does.md) | The Shield-Wall Rune's text says what the battle does | 2026-10-31 | Confirmed |
| [R-152](R-152-the-plus-three-tax-items-say-three-gold-each-tax-season.md) | The "+3% tax" items say +3 gold each tax season | 2026-10-31 | Confirmed |
| [R-153](R-153-two-second-wind-items-shrug-off-a-killing-blow-and-four-say-the-30-percent.md) | The Ring of the Unbroken Pulse and the Great Helm of the Deathless shrug off a killing blow; four more items state the 30% | 2026-10-31 | Confirmed |
| [R-154](R-154-the-terror-items-say-the-foe-flees-half-the-time.md) | The terror items say the foe flees half the time | 2026-10-31 | Confirmed |
| [R-155](R-155-clairvoyance-finds-an-invisible-hero-and-a-spy-who-stays-loses-him.md) | Clairvoyance finds an invisible hero, and a spy who stays doesn't see what he does once he has vanished | 2026-11-02 | Confirmed |
| [R-158](R-158-invisibility-waits-while-a-hero-leads-armies.md) | Invisibility waits while a hero leads armies | 2026-11-05 | Confirmed |
| [R-159](R-159-a-curse-in-battle-halves-a-master-druids-whole-druid.md) | A Curse in battle halves a master Druid's whole Druid | 2026-11-15 | Confirmed |
| [R-191](R-191-the-philosophers-stones-text-says-the-skeletal-companies-are-left-out.md) | The Philosopher's Stone's text says the skeletal companies are left out | 2026-11-27 | Confirmed |
| [R-197](R-197-control-undead-and-the-holy-symbol-count-the-same-companies-as-undead.md) | Control Undead and the Holy Symbol count the same companies as undead | 2026-11-24 | Confirmed |
| [R-218](R-218-a-province-spell-with-no-province-picked-aims-at-the-casters-own.md) | A province spell with no province picked aims at the caster's own | 2026-12-05 | Confirmed |
| [R-229](R-229-a-psychic-blast-takes-the-commanders-druid-from-his-beasts-strikes-no-more.md) | A Psychic Blast takes the commander's Druid from his beasts' strikes, no more | 2026-12-05 | Confirmed |
| [R-238](R-238-a-commander-struck-by-a-psychic-blast-keeps-leading-his-own-races-companies.md) | A commander struck by a Psychic Blast keeps leading his own race's companies | 2026-12-07 | Decided, not built |
| [R-246](R-246-mirror-images-caster-concentrates-and-takes-no-action-while-it-holds.md) | Mirror Image's caster concentrates and takes no action while it holds | 2026-12-07 | Confirmed |
| [R-247](R-247-control-undead-grips-as-long-as-a-psychic-blast-stuns.md) | Control Undead grips as long as a Psychic Blast stuns | 2026-12-07 | Confirmed |
| [R-450](R-450-illusory-terrain-never-fools-a-realm-about-land-it-holds.md) | Illusory Terrain never fools a realm about land it holds | 2026-12-21 | Confirmed |
| [R-458](R-458-a-minted-copy-is-named-for-its-shape.md) | A minted copy is named for its shape | 2026-12-19 | Confirmed |
| [R-478](R-478-spiritwrack-holds-a-spell-power-or-bow-shot-for-later.md) | Spiritwrack holds a spell, power or bow shot for later | 2026-12-21 | Confirmed |
| [R-479](R-479-a-binding-counts-the-targets-own-actions.md) | A binding counts the target's own actions | 2026-12-21 | Confirmed |
| [R-480](R-480-invisibility-may-hide-a-hero-of-your-realm-or-an-allys-in-your-province-items-hide-the-wearer-only.md) | Invisibility may be cast on a hero of your realm or an ally's in your province; an item hides its wearer only | 2026-12-21 | Confirmed |
| [R-482](R-482-oratory-and-phantasmal-armies-reach-an-allied-realms-hero-in-the-province.md) | Oratory and Phantasmal Armies reach an allied realm's hero in the province | 2026-12-21 | Confirmed |

### Sight, spying and what a realm knows

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-003](R-003-title-intel-names-every-rival.md) | Title intelligence reports on every rival realm | 2026-09-17 | Confirmed |
| [R-020](R-020-own-provinces-seen-fully.md) | A realm sees its own provinces fully | 2026-09-21 | Confirmed (open question) |
| [R-035](R-035-hunting-rumours-always-learn.md) | Hunting Rumours always learns everything paid for | 2026-09-23 | Confirmed |
| [R-046](R-046-unmet-realms-are-nameless.md) | Realms you have not met are nameless | 2026-09-24 | Confirmed |
| [R-048](R-048-heroes-not-yet-joined.md) | A hero being hired is unknown until he joins | 2026-09-24 | Confirmed |
| [R-060](R-060-event-lines-need-sight.md) | Province events are seen only by those who can see the province | 2026-09-27 | Confirmed |
| [R-064](R-064-odds-against-unknown-rivals.md) | Odds against an unknown rival show only the outcome | 2026-09-27 | Confirmed |
| [R-101](R-101-hp-rises-are-private.md) | Only your own heroes' HP rises are shown | 2026-10-12 | Confirmed |
| [R-110](R-110-heroes-sharing-a-province.md) | Another realm's hero beside yours is always seen, and only roughly | 2026-10-15 | Confirmed |
| [R-111](R-111-what-spying-shows.md) | What spying shows | 2026-10-15 | Confirmed |
| [R-117](R-117-max-hp-rises-outside-a-fight-are-private.md) | Only your own realm reads your hero's maximum-HP rise outside a fight | 2026-10-31 | Confirmed |
| [R-118](R-118-a-spy-who-stays-sees-deeds-not-news.md) | A spy who stays in a province sees what rival heroes do there, never their realm's news | 2026-10-31 | Confirmed |
| [R-138](R-138-an-onlooker-with-a-hero-there-reads-a-battles-one-line-summary.md) | A realm with a hero where two other realms fight reads the battle's one-line summary | 2026-10-31 | Confirmed |
| [R-179](R-179-only-your-own-realm-reads-your-heros-maximum-hp-falling-or-its-new-reckoning.md) | Only your own realm reads your hero's maximum HP falling outside a fight, or its one-time new reckoning | 2026-11-02 | Confirmed |
| [R-182](R-182-what-a-realm-learns-of-another-realms-heroes-follows-the-maps-sight-rule.md) | What a realm learns of another realm's heroes follows the map's sight rule | 2026-11-15 | Confirmed |
| [R-185](R-185-a-battles-line-is-read-only-by-those-who-fought-in-it-whatever-its-type.md) | A battle's line is read only by those who fought in it, whatever kind of line it is | 2026-11-21 | Confirmed |
| [R-186](R-186-a-line-seen-in-a-province-is-read-by-whoever-has-eyes-there-whatever-its-type.md) | A line seen in a province is read by whoever has eyes there, whatever kind of line it is | 2026-11-21 | Confirmed |
| [R-212](R-212-the-informant-network-names-any-realms-hero-but-an-allys.md) | The Informant Network names any realm's hero but an ally's | 2026-12-05 | Decided, not built |
| [R-221](R-221-a-heros-maximum-hp-rise-after-a-fight-is-read-by-his-own-realm-alone.md) | A hero's maximum-HP rise after a fight is read by his own realm alone | 2026-12-05 | Confirmed |
| [R-237](R-237-a-realms-bordering-provinces-are-those-its-map-draws-for-the-rulebook-and-the-computer-realms-too.md) | A realm's bordering provinces are those its map draws, for the rulebook and the computer realms too | 2026-11-24 | Confirmed |
| [R-259](R-259-another-realms-hero-leading-armies-next-to-your-land-is-seen-with-his-hosts-rough-size.md) | Another realm's hero leading armies next to your land is seen, with his host's rough size | 2026-12-08 | Confirmed |
| [R-430](R-430-a-report-shows-the-falls-its-heroes-saw-and-the-bodies-they-came-on-that-year.md) | A report shows the falls its heroes saw, and the bodies they came on, that year | 2026-12-18 | Confirmed |
| [R-442](R-442-a-provinces-features-show-at-an-even-spread-of-its-exploring-the-last-at-100-percent.md) | A province's features show at an even spread of its exploring, the last at 100% | 2026-12-19 | Confirmed |
| [R-449](R-449-a-charmed-heros-rise-in-maximum-hp-is-read-by-the-realm-he-fought-for-and-his-own.md) | A charmed hero's rise in maximum HP is read by the realm he fought for and by his own | 2026-12-21 | Confirmed |
| [R-477](R-477-a-local-chieftain-leading-a-host-next-to-your-land-is-seen-with-his-hosts-rough-size.md) | A local chieftain leading a host next to your land is seen, with his host's rough size | 2026-12-21 | Confirmed |

### Diplomacy, the titles and a game's end

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-002](R-002-titles-same-for-every-alignment.md) | Every alignment competes for every Imperial Title on the same terms | 2026-09-16 | Confirmed |
| [R-044](R-044-breaking-an-alliance.md) | Breaking an alliance makes realms neutral | 2026-09-24 | Superseded |
| [R-061](R-061-conceded-realms.md) | A realm that has conceded | 2026-09-27 | Confirmed |
| [R-142](R-142-a-declaration-of-war-meets-the-realm-that-declared-it.md) | A declaration of war counts as meeting the realm that declared it | 2026-10-31 | Confirmed |
| [R-235](R-235-a-game-nobody-wins-has-its-own-line-and-the-last-turn-gives-no-bar-warning.md) | A game nobody wins has its own line, and the last turn gives no bar warning | 2026-12-05 | Confirmed |
| [R-255](R-255-in-a-game-of-three-realms-or-fewer-war-is-declared-and-never-ended.md) | In a game of three realms or fewer, war is declared and never ended | 2026-12-07 | Confirmed |
| [R-305](R-305-breaking-an-alliance-returns-the-pair-to-neutral-for-every-creed.md) | Breaking an alliance returns the pair to Neutral, for every creed | 2026-12-11 | Confirmed |
| [R-443](R-443-war-may-be-declared-on-a-realm-that-has-conceded-and-nothing-else.md) | War may be declared on a realm that has conceded, and nothing else | 2026-12-19 | Confirmed |
| [R-444](R-444-the-reckonings-bloc-is-fixed-when-the-claim-is-made.md) | The Reckoning's bloc is fixed when the claim is made | 2026-12-19 | Confirmed |
| [R-452](R-452-every-realm-sees-a-claims-recorded-bar-and-the-share-of-its-bloc.md) | Every realm sees a claim's recorded bar and the share of its bloc | 2026-12-22 | Confirmed |
| [R-504](R-504-features-a-hero-finds-dont-count-toward-the-loremaster.md) | Features a hero finds don't count toward the Loremaster | 2026-12-24 | Confirmed |

### The alignments and the races: what they share

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-030](R-030-fervour.md) | Fervour: what each crown gets, and nothing stacks | 2026-09-23 | Confirmed |
| [R-065](R-065-orcish-war-spoils.md) | Orcish war-spoils: a true half, on every attacking win | 2026-09-27 | Confirmed |
| [R-104](R-104-evil-and-druidic-crowns.md) | The Evil and Druidic crowns | 2026-10-13 | Confirmed (open question) |
| [R-178](R-178-the-new-alignment-abilities-are-built-as-the-test-games-played-them.md) | The new alignment abilities are built as the test games played them | 2026-11-15 | Confirmed |
| [R-257](R-257-the-set-up-rules-of-the-alignments-stay-unless-a-new-ability-changes-them.md) | The set-up rules of the alignments stay unless a new ability changes them | 2026-12-08 | Confirmed |
| [R-258](R-258-alignment-battle-bonuses-multiply-unless-their-rule-says-otherwise.md) | Alignment battle bonuses multiply unless their rule says otherwise | 2026-12-08 | Confirmed |
| [R-262](R-262-once-a-creeds-zeal-is-gone-its-discoveries-share-is-the-whole-chance.md) | Once a creed's zeal is gone, its discoveries' share is the whole chance | 2026-12-08 | Confirmed |
| [R-431](R-431-the-races-own-abilities-are-set-aside-until-the-new-racial-abilities.md) | The races' own abilities are set aside until the new racial abilities | 2026-12-18 | Confirmed |

### The Good realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-260](R-260-a-good-hero-is-every-hero-serving-a-good-realm.md) | A Good hero is every hero serving a Good realm | 2026-12-08 | Confirmed |
| [R-263](R-263-muster-rolls-is-retired-with-call-to-arms.md) | Muster Rolls is retired with Call to Arms | 2026-12-08 | Confirmed |
| [R-264](R-264-a-good-host-on-defend-rides-out-two-provinces-as-a-march.md) | A Good host on Defend rides out up to two provinces, as a march | 2026-12-08 | Superseded |
| [R-265](R-265-a-good-hero-with-no-victors-choice-set-takes-parole.md) | A Good hero with no Victor's Choice set takes Parole | 2026-12-08 | Confirmed |
| [R-266](R-266-the-vow-of-mercy-heals-the-heroes-of-his-realm-and-its-allies.md) | The Vow of Mercy heals the heroes of his realm and of its allies | 2026-12-08 | Confirmed |
| [R-267](R-267-fellowships-extra-tactical-stays-within-tacticals-ceiling-of-5.md) | Fellowship's extra Tactical stays within Tactical's ceiling of 5 | 2026-12-10 | Confirmed |
| [R-268](R-268-a-good-heros-companions-are-the-other-living-heroes-of-his-realm-and-its-allies-beside-him.md) | A Good hero's companions are the other living heroes of his realm and of its allies beside him | 2026-12-10 | Confirmed |
| [R-269](R-269-every-fight-between-two-heroes-counts-for-fellowship-and-the-hero-carried-off-loses-one-magic-item.md) | Every fight between two heroes counts for Fellowship, and the hero carried off loses one magic item | 2026-12-10 | Confirmed |
| [R-270](R-270-fellowship-in-a-lair-adds-half-the-best-companions-effective-melee-rounded-up-within-9.md) | Fellowship in a lair adds half the best companion's effective Melee, rounded up, within 9 | 2026-12-10 | Confirmed |
| [R-271](R-271-a-good-heros-rest-with-a-companion-heals-double-the-whole-heal-after-every-other-raise.md) | A Good hero's Rest with a companion heals double: the whole heal, after every other raise | 2026-12-10 | Confirmed |
| [R-272](R-272-lend-the-kings-arm-costs-no-gold-but-is-the-kings-order-for-its-phase.md) | Lend the King's Arm costs no gold, but is the king's order for its phase | 2026-12-10 | Confirmed |
| [R-273](R-273-a-hero-lent-the-kings-arm-counts-the-kings-trained-level-and-the-king-counts-none-to-the-turns-end.md) | A hero lent the King's Arm counts the king's trained level, and the king counts none, to the turn's end | 2026-12-10 | Superseded |
| [R-274](R-274-a-good-realms-watch-fires-show-each-hero-of-a-realm-at-war-with-it-leading-companies-within-2-of-its-land-where-it-has-been.md) | A Good realm's watch-fires show each hero of a realm at war with it leading companies within 2 of its land, where it has been | 2026-12-10 | Confirmed |
| [R-275](R-275-a-good-realm-allies-with-no-evil-or-undead-realm-and-a-standing-alliance-drops-to-peace.md) | A Good realm allies with no Evil or Undead realm, and such an alliance that stands drops to peace | 2026-12-10 | Confirmed |
| [R-276](R-276-a-good-realm-and-its-ally-share-their-sight-of-a-realm-both-are-at-war-with-and-have-met.md) | A Good realm and its ally share their sight of a realm both are at war with and have met | 2026-12-10 | Confirmed |
| [R-277](R-277-a-good-realm-and-its-ally-defend-each-others-land.md) | A Good realm and its ally defend each other's land | 2026-12-10 | Superseded |
| [R-278](R-278-a-good-realm-and-its-ally-earn-gifts-of-friendship-each-allied-turn.md) | A Good realm and its ally earn gifts of friendship each allied turn | 2026-12-10 | Confirmed |
| [R-279](R-279-a-good-realms-hosts-fight-harder-in-a-just-war.md) | A Good realm's hosts fight harder in a just war | 2026-12-10 | Confirmed |
| [R-470](R-470-a-good-host-on-defend-rides-out-up-to-two-provinces-to-a-host-marching-in-or-raised-in-place.md) | A Good host on Defend rides out up to two provinces, to a host marching in or raised in place | 2026-12-20 | Confirmed |
| [R-471](R-471-a-good-realm-and-its-ally-defend-each-others-land-at-the-full-reach.md) | A Good realm and its ally defend each other's land, at the full reach | 2026-12-20 | Confirmed |
| [R-472](R-472-shield-of-the-realms-half-wage-is-for-companies-stationed-with-no-hero-leading-them.md) | Shield of the Realm's half wage is for companies stationed with no hero leading them | 2026-12-20 | Confirmed |
| [R-473](R-473-a-hero-lent-the-kings-arm-adds-the-kings-trained-level-to-his-own-up-to-nine.md) | A hero lent the King's Arm adds the king's trained level to his own, up to 9 | 2026-12-20 | Confirmed |
| [R-474](R-474-a-lent-skill-opens-a-heros-passive-mastery-perks-and-never-a-mastery-order.md) | A lent skill opens a hero's passive mastery perks, never a mastery order | 2026-12-20 | Confirmed |
| [R-476](R-476-a-good-realm-and-its-ally-are-told-what-binds-their-alliance.md) | A Good realm and its ally are told what binds their alliance | 2026-12-20 | Confirmed |

### The Divine realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-009](R-009-divine-return-needs-holy-ground.md) | A fallen Divine character returns only on holy ground | 2026-09-20 | Confirmed |
| [R-045](R-045-consecration-capture-experience.md) | Taking holy ground: experience by the conqueror's crown | 2026-09-24 | Confirmed |
| [R-116](R-116-hierophant-without-consecrate.md) | Consecrate does not count toward the Hierophant | 2026-10-15 | Confirmed |
| [R-195](R-195-a-realm-may-consecrate-a-sea-province-it-holds.md) | A realm may consecrate a sea province it holds | 2026-12-01 | Confirmed |
| [R-280](R-280-a-divine-kings-first-white-magic-counts-one-level-higher-too.md) | A Divine king's first White Magic counts one level higher too | 2026-12-11 | Confirmed |
| [R-281](R-281-holy-ground-consecrated-under-the-old-rule-stays-and-new-ground-may-grow-beside-it.md) | Holy ground consecrated under the old rule stays, and new ground may grow beside it | 2026-12-11 | Confirmed |
| [R-282](R-282-the-capital-itself-is-never-consecrated.md) | The capital itself is never consecrated | 2026-12-11 | Confirmed |
| [R-283](R-283-holy-ground-grows-from-the-founding-capital-only-while-the-realm-holds-it.md) | Holy ground grows from the founding capital only while the realm holds it | 2026-12-11 | Confirmed |
| [R-284](R-284-holy-defence-is-always-on-against-any-attacker-and-multiplies.md) | Holy defence is always on, against any attacker, and multiplies | 2026-12-11 | Confirmed |
| [R-285](R-285-smite-the-unholy-and-a-crusade-dont-multiply-only-the-better-counts.md) | Smite the Unholy and a crusade don't multiply: only the better counts | 2026-12-11 | Confirmed |
| [R-286](R-286-a-crusade-names-only-a-realm-at-war-and-ends-by-itself-with-the-war.md) | A crusade names only a realm at war, and ends by itself with the war | 2026-12-11 | Confirmed |
| [R-287](R-287-a-crusades-price-is-10-percent-of-the-last-early-winters-collection.md) | A crusade's price is 10% of the last Early Winter's collection | 2026-12-11 | Confirmed |
| [R-288](R-288-holy-sites-is-retired-with-consecrates-limit.md) | Holy Sites is retired with Consecrate's limit | 2026-12-11 | Confirmed |
| [R-289](R-289-holy-ground-pays-tithes-and-the-old-discovery-tithes-is-renamed-parish-dues.md) | Holy ground pays Tithes, and the old discovery Tithes is renamed Parish Dues | 2026-12-11 | Confirmed |
| [R-290](R-290-evil-and-undead-forces-are-the-forces-of-an-evil-or-undead-realm.md) | Evil and Undead forces are the forces of an Evil or Undead realm | 2026-12-11 | Confirmed |
| [R-291](R-291-only-the-province-that-changes-hands-loses-its-holiness.md) | Only the province that changes hands loses its holiness | 2026-12-11 | Confirmed |
| [R-296](R-296-divine-graces-return-still-spends-the-holy-ground-the-hero-rises-on.md) | Divine Grace's return still spends the holy ground the hero rises on | 2026-12-11 | Confirmed |
| [R-297](R-297-a-hero-divine-grace-returns-rises-at-half-his-most-health.md) | A hero Divine Grace returns rises at half his most health | 2026-12-11 | Confirmed |
| [R-298](R-298-a-hero-divine-grace-returns-comes-back-without-his-companies-and-items-a-king-too.md) | A hero Divine Grace returns comes back without his companies and items, a king too | 2026-12-11 | Confirmed |
| [R-299](R-299-a-divine-hero-for-the-crusades-abilities-is-every-hero-serving-the-divine-realm.md) | A Divine hero, for the crusade's abilities, is every hero serving the Divine realm | 2026-12-11 | Confirmed |
| [R-300](R-300-the-hounds-of-god-overrule-only-the-catch-roll-and-the-quarrys-vanish.md) | The Hounds of God overrule only the catch roll and the quarry's Vanish | 2026-12-11 | Confirmed |
| [R-301](R-301-holy-wrath-counts-in-every-fight-between-two-heroes.md) | Holy wrath counts in every fight between two heroes | 2026-12-11 | Confirmed |
| [R-302](R-302-holy-wraths-more-harm-is-each-melee-blows-rounded-up-before-the-half-cap.md) | Holy wrath's more harm is each melee blow's, rounded up, before the half cap | 2026-12-11 | Confirmed |
| [R-303](R-303-every-company-killed-in-a-battle-on-holy-ground-leaves-no-grave-either-side.md) | Every company killed in a battle on holy ground leaves no grave, either side | 2026-12-11 | Confirmed |
| [R-433](R-433-holy-wraths-melee-plus-2-is-always-2-higher-up-to-9.md) | Holy wrath's Melee +2 is always 2 higher, up to 9 | 2026-12-18 | Confirmed |
| [R-434](R-434-a-quarry-the-hounds-of-god-catch-after-his-vanish-can-die-in-that-fight.md) | A quarry the Hounds of God catch after his Vanish can die in that fight | 2026-12-18 | Confirmed |
| [R-435](R-435-the-last-rites-stop-the-iron-throne-too.md) | The Last Rites stop the Iron Throne too | 2026-12-18 | Confirmed |
| [R-490](R-490-a-divine-realm-cannot-raise-a-hero-of-the-undead-creed.md) | A Divine realm cannot raise a hero of the Undead creed | 2026-12-21 | Confirmed |
| [R-491](R-491-a-divine-hero-returns-at-the-start-of-the-second-turn-after-his-fall-and-a-divine-king-at-the-next.md) | A Divine hero returns at the start of the second turn after his fall, and a Divine king at the next | 2026-12-21 | Confirmed |
| [R-493](R-493-the-realms-report-tells-when-each-fallen-divine-hero-returns-and-where-he-most-likely-rises.md) | The realm's report tells when each fallen Divine hero returns, and where he most likely rises | 2026-12-21 | Confirmed |

### The Evil realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-102](R-102-terror.md) | Terror stacks three times, and Evil realms see it | 2026-10-12 | Confirmed (open question) |
| [R-304](R-304-every-hero-needs-his-druid-to-lead-monsters-evil-included.md) | Every hero needs his Druid to lead Monsters, an Evil realm's included | 2026-12-11 | Confirmed |
| [R-306](R-306-sack-and-burn-has-no-effect-for-now.md) | Sack and Burn has no effect for now | 2026-12-11 | Confirmed |
| [R-307](R-307-a-provinces-terror-goes-when-it-changes-hands.md) | A province's Terror goes when it changes hands | 2026-12-11 | Confirmed |
| [R-308](R-308-an-evil-realms-hero-who-slays-a-hero-leaves-a-stack-of-terror-where-he-falls.md) | An Evil realm's hero who slays a hero leaves a stack of Terror where he falls | 2026-12-11 | Confirmed |
| [R-309](R-309-terror-lasts-until-something-removes-it.md) | Terror lasts until something removes it | 2026-12-11 | Confirmed |
| [R-310](R-310-a-provinces-terror-belongs-to-the-evil-realm-whose-stack-came-first.md) | A province's Terror belongs to the Evil realm whose stack came first | 2026-12-11 | Confirmed |
| [R-311](R-311-spread-dread-is-given-in-any-province-the-heros-realm-doesnt-hold.md) | Spread Dread is given in any province the hero's realm doesn't hold | 2026-12-11 | Confirmed |
| [R-313](R-313-savage-fury-counts-for-any-force-of-an-evil-realm-with-a-monster-a-garrison-included.md) | Savage Fury counts for any force of an Evil realm with a Monster, a garrison included | 2026-12-11 | Confirmed |
| [R-314](R-314-night-attack-is-an-evil-kings-move-into-a-neighbour-by-night.md) | Night Attack is an Evil king's Move into a neighbour, by night | 2026-12-11 | Confirmed |
| [R-315](R-315-the-tribute-of-fear-is-paid-by-the-provinces-holder-or-from-nowhere-if-unclaimed.md) | The Tribute of Fear is paid by the province's holder, or from nowhere if no realm holds it | 2026-12-11 | Confirmed |
| [R-316](R-316-the-realm-that-pays-the-tribute-of-fear-is-told-which-of-its-provinces-pay.md) | The realm that pays the Tribute of Fear is told which of its provinces pay | 2026-12-12 | Confirmed |
| [R-317](R-317-any-way-an-evil-realms-hero-slays-a-hero-lays-the-stack.md) | Any way an Evil realm's hero slays a hero lays the stack of Terror | 2026-12-12 | Confirmed |
| [R-318](R-318-every-host-of-the-evil-realm-attacking-the-province-that-phase-fights-by-night.md) | Every host of the Evil realm attacking the province that phase fights by night | 2026-12-12 | Confirmed |
| [R-319](R-319-a-curse-cast-by-night-weighs-the-halved-tactical.md) | A Curse cast on a commander the night falls on weighs his halved Tactical | 2026-12-12 | Confirmed |
| [R-320](R-320-an-evil-realms-win-in-its-allys-province-lays-terror-and-the-ally-pays-the-tribute.md) | An Evil realm's win in its ally's province lays Terror there, and the ally pays the tribute | 2026-12-12 | Confirmed |
| [R-321](R-321-another-evil-realms-province-takes-the-stack-a-slain-hero-lays.md) | Another Evil realm's province takes the stack a slain hero lays | 2026-12-12 | Confirmed |

### The Undead realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-213](R-213-an-undead-realm-never-rolls-zeal-and-war-chants-gives-it-none.md) | An Undead realm never rolls zeal, and War Chants gives it none | 2026-12-05 | Confirmed |
| [R-215](R-215-a-skeletal-company-that-flees-or-is-stranded-crumbles-to-a-grave.md) | A skeletal company that flees or is stranded crumbles to a grave | 2026-12-05 | Confirmed |
| [R-254](R-254-a-summoned-or-bound-company-that-dies-leaves-no-grave.md) | A summoned or bound company that dies leaves no grave | 2026-12-07 | Confirmed |
| [R-322](R-322-the-risen-dead-follow-only-the-undead-and-an-undead-hero-is-undead-in-personal-combat.md) | The risen dead still follow only the Undead, and an Undead hero is still undead in personal combat | 2026-12-12 | Confirmed |
| [R-323](R-323-any-hero-with-necromancy-casts-skeletal-armies-and-it-alone-raises-the-dead.md) | Any hero with Necromancy casts Skeletal Armies, and the spell alone raises the dead | 2026-12-12 | Confirmed |
| [R-324](R-324-corpse-carters-has-no-effect-for-now.md) | Corpse-Carters has no effect for now | 2026-12-12 | Confirmed |
| [R-325](R-325-the-dead-fear-nothing-lifts-only-the-skeletal-companies-of-a-led-host.md) | The dead fear nothing lifts only the skeletal companies of a led host | 2026-12-12 | Confirmed |
| [R-326](R-326-a-skeletal-company-that-crumbles-leaves-no-grave.md) | A skeletal company that crumbles leaves no grave | 2026-12-12 | Confirmed |
| [R-327](R-327-bind-the-bones-raises-the-strongest-skeletal-companies-first-while-the-gold-lasts.md) | Bind the Bones raises the strongest skeletal companies first, while the gold lasts | 2026-12-12 | Confirmed |
| [R-328](R-328-bind-the-bones-is-the-only-way-a-skeletal-company-rises-in-quality.md) | Bind the Bones is the only way a skeletal company rises in quality | 2026-12-12 | Confirmed |
| [R-330](R-330-an-undead-realms-heroes-count-their-necromancy-one-level-higher-in-every-reading.md) | An Undead realm's heroes count their Necromancy one level higher, in every reading | 2026-12-12 | Confirmed |
| [R-331](R-331-barrows-reach-running-worlds-placed-by-the-games-own-seed.md) | Barrows reach running worlds, placed by the game's own seed | 2026-12-13 | Confirmed |
| [R-332](R-332-barrows-lie-only-in-a-world-with-an-undead-realm.md) | Barrows lie only in a world with an Undead realm | 2026-12-13 | Confirmed |
| [R-333](R-333-a-barrow-is-a-site-with-no-guardian-found-by-exploring.md) | A barrow is a site with no guardian, found by exploring | 2026-12-13 | Confirmed |
| [R-334](R-334-the-barrow-near-the-undead-capital-lies-one-or-two-hexes-from-it.md) | The barrow near the Undead capital lies one or two hexes from it | 2026-12-13 | Confirmed |
| [R-335](R-335-each-barrow-an-undead-realm-holds-raises-its-necromancers-a-level-up-to-nine.md) | Each barrow an Undead realm holds raises its necromancers a level, up to nine | 2026-12-13 | Confirmed |
| [R-336](R-336-a-barrow-an-undead-realm-holds-tops-its-graves-up-each-turn.md) | A barrow an Undead realm holds tops its graves up each turn | 2026-12-13 | Confirmed |
| [R-337](R-337-graves-never-rot-in-a-barrow-province-whoever-holds-it.md) | Graves never rot in a barrow province, whoever holds it | 2026-12-13 | Confirmed |
| [R-338](R-338-any-hero-of-an-undead-realm-the-king-too-may-blight-the-land.md) | Any hero of an Undead realm, the king too, may Blight the Land | 2026-12-13 | Confirmed |
| [R-339](R-339-blighted-land-pays-one-tax-whatever-would-add-to-it.md) | Blighted land pays 1 tax, whatever would add to it | 2026-12-13 | Confirmed |
| [R-340](R-340-blighted-land-is-never-cleansed-and-cannot-be-consecrated.md) | Blighted land is never cleansed and can't be consecrated | 2026-12-13 | Confirmed |
| [R-341](R-341-the-standing-dead-keep-in-a-barrow-or-blighted-province-their-realm-holds.md) | The standing dead keep in a barrow or blighted province their realm holds | 2026-12-13 | Confirmed |
| [R-342](R-342-lichdom-raises-the-undead-king-at-the-held-barrow-nearest-where-he-fell.md) | Lichdom raises the Undead king at the held barrow nearest where he fell | 2026-12-13 | Confirmed |
| [R-343](R-343-the-undead-king-rises-as-divine-grace-returns-a-hero-and-no-heir-is-crowned-while-he-waits.md) | The Undead king rises as Divine Grace returns a hero, and no heir is crowned while he waits | 2026-12-13 | Confirmed |
| [R-344](R-344-a-divine-heros-soul-is-taken-when-an-undead-realms-hero-slays-him-by-his-own-blow-or-spell.md) | A Divine hero's soul is taken when an Undead realm's hero slays him by his own blow or spell | 2026-12-13 | Confirmed |
| [R-345](R-345-a-bound-soul-blocks-divine-grace-and-every-realms-raising-of-the-dead.md) | A bound soul blocks Divine Grace and every realm's raising of the dead | 2026-12-13 | Confirmed |
| [R-346](R-346-freed-souls-return-by-divine-grace-at-the-next-turns-start-as-if-just-fallen.md) | Freed souls return by Divine Grace at the next turn's start, as if just fallen | 2026-12-13 | Superseded |
| [R-347](R-347-any-death-of-the-undead-king-frees-every-soul-he-bound.md) | Any death of the Undead king frees every soul he bound | 2026-12-13 | Confirmed |
| [R-348](R-348-a-divine-king-whose-soul-is-bound-is-succeeded-and-freed-returns-as-a-hero.md) | A Divine king whose soul is bound is succeeded, and freed returns as a hero | 2026-12-13 | Confirmed |
| [R-349](R-349-holy-ground-an-undead-realm-takes-is-never-holy-again-and-one-company-rises.md) | Holy ground an Undead realm takes is never holy again, and one company rises | 2026-12-13 | Confirmed |
| [R-489](R-489-a-hero-of-an-undead-realm-raises-the-fallen-as-undead.md) | A hero of an Undead realm raises the fallen as Undead | 2026-12-21 | Confirmed |
| [R-492](R-492-freed-souls-wait-the-full-turn-too-counted-from-their-freeing.md) | Freed souls wait the full turn too, counted from their freeing | 2026-12-21 | Confirmed |

### The Druidic realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-193](R-193-home-of-the-wild-follows-the-realms-creed-or-the-commanders.md) | Home of the Wild follows the realm's creed or the commander's | 2026-11-28 | Superseded |
| [R-230](R-230-a-druidic-realm-or-a-druidic-commander-in-any-realm-leads-creatures-with-no-druid.md) | A Druidic realm, or a Druidic commander in any realm, leads Creatures with no Druid | 2026-12-05 | Superseded |
| [R-351](R-351-a-druidic-realms-creatures-need-their-druid-like-any-realms.md) | A Druidic realm's Creatures need their Druid like any realm's | 2026-12-14 | Confirmed |
| [R-352](R-352-home-of-the-wild-lifts-every-company-of-a-druidic-realm-in-forest-and-jungle.md) | Home of the Wild lifts every company of a Druidic realm in forest and jungle | 2026-12-14 | Confirmed |
| [R-353](R-353-the-beasts-are-yours-counts-a-creature-province-no-realm-holds.md) | The beasts are yours counts a Creature province no realm holds | 2026-12-14 | Confirmed |
| [R-354](R-354-the-beasts-are-yours-is-its-factor-only.md) | The beasts are yours is its factor only | 2026-12-14 | Confirmed |
| [R-355](R-355-beast-mastery-is-forty-a-level-for-a-druidic-leader-and-twenty-for-any-other.md) | Beast mastery is +40% a level for a Druidic leader, and +20% for any other | 2026-12-14 | Confirmed |
| [R-356](R-356-a-druidic-realms-heroes-count-their-druid-one-level-higher-in-every-reading-their-masteries-too.md) | A Druidic realm's heroes count their Druid one level higher in every reading, their masteries too | 2026-12-14 | Confirmed |
| [R-357](R-357-a-druidic-realms-heroes-are-beast-friends-leading-two-more-beasts-from-druid-1.md) | A Druidic realm's heroes are Beast-friends, leading two more beasts from Druid 1 | 2026-12-14 | Confirmed |
| [R-358](R-358-the-wood-provides-halves-only-creature-companies-wages-monsters-pay-in-full.md) | The Wood Provides halves only Creature companies' wages; Monsters pay in full | 2026-12-14 | Confirmed |
| [R-359](R-359-the-wood-provides-and-the-other-halves-give-half-at-most-never-a-quarter.md) | The Wood Provides and the other halves give half at most, never a quarter | 2026-12-14 | Confirmed |
| [R-360](R-360-green-healing-gives-back-half-his-most-health-never-past-full.md) | Green healing gives back half his most health, never past full | 2026-12-14 | Confirmed |
| [R-361](R-361-hidden-paths-hides-the-kings-host-only-from-the-border-sight-and-the-watch-fires.md) | Hidden Paths hides the king's host only from the border sight and the Watch-fires | 2026-12-14 | Confirmed |
| [R-362](R-362-hidden-paths-may-be-given-anywhere-and-holds-in-the-woods-until-the-next-turns-orders.md) | Hidden Paths may be given anywhere and holds in the woods until the next turn's orders | 2026-12-14 | Confirmed |
| [R-363](R-363-grow-the-wild-the-player-chooses-forest-or-jungle-in-the-order.md) | Grow the Wild: the player chooses forest or jungle in the order | 2026-12-14 | Confirmed |
| [R-364](R-364-grow-the-wild-grows-any-plains-or-desert-province-the-realm-holds-and-changes-only-its-ground.md) | Grow the Wild grows any plains or desert province the realm holds, and changes only its ground | 2026-12-14 | Confirmed |
| [R-451](R-451-a-druidic-realm-sees-whether-terror-lingers-where-its-own-heroes-stand.md) | A Druidic realm sees whether Terror lingers where its own heroes stand | 2026-12-22 | Confirmed |

### The Pagan realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-008](R-008-one-rite-per-province.md) | One rite per ritual site per turn | 2026-09-19 | Confirmed |
| [R-214](R-214-the-wild-hunts-beasts-need-no-druid.md) | The Wild Hunt's beasts need no Druid | 2026-12-05 | Confirmed |
| [R-239](R-239-the-wild-hunts-beasts-count-druid-mastery-from-their-own-need.md) | The Wild Hunt's beasts count Druid mastery from their own need | 2026-12-07 | Confirmed |
| [R-365](R-365-pagans-sites-are-called-ritual-sites-in-every-text-players-read.md) | Pagan's sites are called ritual sites in every text players read | 2026-12-14 | Confirmed |
| [R-366](R-366-the-pagan-rites-are-one-order-perform-rite-and-one-rite-a-province-a-turn-covers-them-all.md) | The Pagan rites are one order, Perform Rite, and one rite a province a turn covers them all | 2026-12-14 | Confirmed |
| [R-367](R-367-any-ritual-site-in-a-province-the-realm-holds-may-be-woken-found-or-not.md) | Any ritual site in a province the realm holds may be woken, found or not | 2026-12-14 | Confirmed |
| [R-368](R-368-a-woken-ritual-site-is-sacred-to-one-pagan-realm-at-a-time-and-is-woken-once.md) | A woken ritual site is sacred to one Pagan realm at a time, and is woken once | 2026-12-14 | Confirmed |
| [R-369](R-369-a-woken-ritual-site-pays-3g-every-turn-to-the-realm-it-is-sacred-to.md) | A woken ritual site pays 3g every turn to the realm it is sacred to | 2026-12-14 | Confirmed |
| [R-370](R-370-every-realm-that-knows-a-ritual-site-sees-whether-it-is-woken-and-to-whom.md) | Every realm that knows a ritual site sees whether it is woken, and to whom it is sacred | 2026-12-14 | Confirmed |
| [R-371](R-371-the-rite-of-supplanting-takes-a-woken-ritual-site-from-a-pagan-realm-that-is-not-an-ally.md) | The Rite of Supplanting takes a woken ritual site from a Pagan realm that is not an ally | 2026-12-14 | Confirmed |
| [R-372](R-372-a-pagan-realms-favour-counts-its-ritual-site-provinces-and-those-woken-for-it.md) | A Pagan realm's Favour counts its ritual-site provinces, and those woken for it | 2026-12-14 | Confirmed |
| [R-373](R-373-favour-lifts-every-company-of-a-pagan-realm-and-nothing-a-pagan-hero-brings-to-another.md) | Favour lifts every company of a Pagan realm, and nothing a Pagan hero brings to another | 2026-12-14 | Confirmed |
| [R-374](R-374-ground-of-the-old-gods-the-higher-of-x1-5-and-favour-defending-a-ritual-site-province.md) | Ground of the Old Gods: the higher of ×1.5 and Favour, defending a ritual-site province | 2026-12-14 | Confirmed |
| [R-375](R-375-blood-harvest-raises-a-pagan-victors-own-company-at-an-even-chance-for-each-foe-destroyed.md) | Blood Harvest raises a Pagan victor's own company at an even chance for each foe destroyed | 2026-12-14 | Confirmed |
| [R-376](R-376-the-wild-hunt-and-the-rite-of-blood-need-a-woken-site-sacred-to-the-realm-or-an-ally.md) | The Wild Hunt and the Rite of Blood need a woken site sacred to the realm or an ally | 2026-12-14 | Confirmed |
| [R-377](R-377-the-rites-of-a-woken-site-are-open-while-one-is-sacred-to-the-realm.md) | The rites of a woken site are open while one is sacred to the realm | 2026-12-14 | Confirmed |
| [R-378](R-378-a-rite-at-a-woken-site-needs-a-held-province-and-the-wild-hunt-no-company-of-a-realm-not-its-ally-there.md) | A rite at a woken site needs a held province, and the Wild Hunt no company of a realm not its ally there | 2026-12-14 | Confirmed |
| [R-379](R-379-the-wild-hunt-binds-from-the-sites-own-wild-province-or-one-beside-it-the-player-names.md) | The Wild Hunt binds from the site's own wild province, or one beside it the player names | 2026-12-14 | Confirmed |
| [R-380](R-380-the-ley-steps-from-a-usable-site-to-any-other-usable-site-whoever-holds-it.md) | The Ley steps from a usable site to any other usable site, whoever holds it | 2026-12-14 | Confirmed |
| [R-381](R-381-arriving-by-the-ley-is-as-a-march-and-he-marches-no-further-that-turn.md) | Arriving by the Ley is as a march, and he marches no further that turn | 2026-12-14 | Confirmed |
| [R-382](R-382-the-mist-hides-every-host-at-and-beside-the-realms-sites-from-realms-not-its-allies.md) | The mist hides every host at and beside the realm's sites from realms not its allies | 2026-12-14 | Confirmed |
| [R-383](R-383-the-mist-covers-every-woken-site-sacred-to-the-realm-held-or-not-and-the-provinces-beside.md) | The mist covers every woken site sacred to the realm, held or not, and the provinces beside | 2026-12-14 | Confirmed |
| [R-384](R-384-a-pagan-realm-keeps-watch-where-each-of-its-heroes-fell-until-he-is-raised.md) | A Pagan realm keeps watch where each of its heroes fell until he is raised | 2026-12-14 | Confirmed |
| [R-385](R-385-a-pagan-realms-heroes-count-their-explorer-one-level-higher-in-every-reading.md) | A Pagan realm's heroes count their Explorer one level higher, in every reading | 2026-12-14 | Confirmed |
| [R-440](R-440-the-wild-hunts-beasts-return-to-the-wild-when-the-hero-who-bound-them-falls-or-flees.md) | The Wild Hunt's beasts return to the wild when the hero who bound them falls or flees | 2026-12-19 | Confirmed |

### The Neutral realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-156](R-156-the-broker-reaches-what-the-realms-map-shows.md) | The Broker reaches what the realm's map shows | 2026-11-05 | Superseded |
| [R-190](R-190-the-broker-reaches-as-the-turn-does.md) | The Broker reaches as the turn does | 2026-11-24 | Confirmed |
| [R-386](R-386-the-beaten-companies-that-disband-become-a-mercenary-band-when-a-neutral-realms-side-wins.md) | The beaten companies that disband become a mercenary band when a Neutral realm's side wins | 2026-12-14 | Confirmed |
| [R-387](R-387-a-neutral-realms-heroes-lead-any-humanoid-race-at-full-strength-with-no-druid-needed.md) | A Neutral realm's heroes lead any humanoid race at full strength, with no Druid needed | 2026-12-14 | Confirmed |
| [R-388](R-388-a-neutral-garrison-with-no-hero-gives-its-humanoid-companies-open-ranks.md) | A Neutral garrison with no hero gives its humanoid companies Open ranks | 2026-12-14 | Confirmed |
| [R-389](R-389-a-band-a-neutral-realm-hires-at-half-price-draws-its-full-wage.md) | A band a Neutral realm hires at half price draws its full wage | 2026-12-14 | Confirmed |
| [R-390](R-390-the-chance-a-mercenary-band-retires-each-turn-stays-everywhere-the-neutral-capital-too.md) | The chance a mercenary band retires each turn stays everywhere, the Neutral capital too | 2026-12-14 | Confirmed |
| [R-391](R-391-an-embargo-lasts-this-turns-early-winter-and-the-next-two-and-two-embargoes-dont-stack.md) | An Embargo lasts this turn's Early Winter and the next two, and two Embargoes don't stack | 2026-12-14 | Confirmed |
| [R-392](R-392-an-embargo-doubles-only-the-recruit-price-of-creatures-and-monsters-not-their-wages.md) | An Embargo doubles only the recruit price of Creatures and Monsters, not their wages | 2026-12-14 | Confirmed |
| [R-393](R-393-bands-hired-before-condottieri-went-live-carry-no-mark.md) | Bands hired before Condottieri went live carry no mark | 2026-12-14 | Confirmed |
| [R-394](R-394-cheapest-court-stays-it-is-the-ladder-of-hire-wages-every-realm-reads.md) | Cheapest court stays: it is the ladder of hire wages every realm reads | 2026-12-14 | Confirmed |
| [R-395](R-395-a-neutral-hero-may-buy-a-humanoid-province-of-any-other-realm-allies-too-and-no-war-starts.md) | A Neutral hero may buy a humanoid province of any other realm, allies too, and no war starts | 2026-12-15 | Confirmed |
| [R-396](R-396-a-bought-province-is-the-leagues-like-any-other-and-the-gold-stays-paid.md) | A bought province is the League's like any other, and the gold stays paid | 2026-12-15 | Confirmed |
| [R-397](R-397-a-realms-home-province-cant-be-bought.md) | A realm's home province can't be bought | 2026-12-15 | Confirmed |
| [R-398](R-398-the-league-makes-as-many-trade-pacts-as-its-gold-and-its-heroes-orders-allow.md) | The League makes as many Trade Pacts as its gold and its heroes' orders allow | 2026-12-15 | Confirmed |
| [R-399](R-399-guilds-double-the-chance-of-every-rise-in-spy-or-thief-in-the-field-and-by-practice.md) | Guilds double the chance of every rise in Spy or Thief, in the field and by Practice | 2026-12-15 | Confirmed |
| [R-400](R-400-take-captives-is-a-setting-on-each-neutral-heros-encounter-plan-on-by-default.md) | Take captives is a setting on each Neutral hero's encounter plan, on by default | 2026-12-15 | Confirmed |
| [R-401](R-401-every-fight-between-two-heroes-can-take-a-captive-when-the-neutral-hero-strikes-the-other-down.md) | Every fight between two heroes can take a captive when the Neutral hero strikes the other down | 2026-12-15 | Confirmed |
| [R-402](R-402-in-a-battle-the-league-wins-only-the-beaten-commander-is-taken-if-he-lost-half-his-companies.md) | In a battle the League wins, only the beaten commander is taken, if he lost half his companies | 2026-12-15 | Confirmed |
| [R-403](R-403-battlefield-surgery-and-fellowship-of-the-table-come-before-a-capture.md) | Battlefield Surgery and Fellowship of the Table come before a capture | 2026-12-15 | Confirmed |
| [R-404](R-404-the-captor-takes-one-of-the-captives-magic-items-at-random.md) | The captor takes one of the captive's magic items at random | 2026-12-15 | Confirmed |
| [R-405](R-405-a-captive-is-freed-home-when-his-captor-falls-and-released-where-he-stands-when-his-own-realm-falls.md) | A captive is freed home when his captor falls, and released where he stands when his own realm falls | 2026-12-15 | Confirmed |
| [R-406](R-406-a-realm-pays-no-wage-for-a-hero-held-captive.md) | A realm pays no wage for a hero held captive | 2026-12-15 | Confirmed |
| [R-407](R-407-a-captives-realm-may-pay-his-ransom-in-the-three-turns-after-his-capture.md) | A captive's realm may pay his ransom in the three turns after his capture | 2026-12-15 | Confirmed |
| [R-408](R-408-a-ransomed-hero-whose-realm-lost-its-home-province-goes-to-its-province-nearest-it.md) | A ransomed hero whose realm lost its home province goes to its province nearest it | 2026-12-15 | Confirmed |

### The computer realms

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-043](R-043-bots-know-what-a-player-knows.md) | Bots know only what a player in their seat could know | 2026-09-24 | Confirmed |
| [R-055](R-055-bot-opponents.md) | Bot opponents: one strength, Normal or Aggressive | 2026-09-26 | Confirmed |
| [R-203](R-203-a-computer-realm-remembers-a-rival-hosts-latest-sighting-only.md) | A computer realm remembers a rival host's latest sighting only | 2026-12-05 | Confirmed |
| [R-208](R-208-a-computer-realms-new-king-acts-from-his-crowning-his-points-unspent.md) | A computer realm's new king acts from his crowning, his points unspent | 2026-12-05 | Confirmed |
| [R-209](R-209-the-bots-read-last-turns-clairvoyance-target-and-their-own-war-of-this-turn-from-their-view.md) | The bots read last turn's Clairvoyance target and their own war of this turn from their view | 2026-12-05 | Confirmed |
| [R-210](R-210-a-computer-fleet-judges-a-sea-out-of-sight-by-the-beasts-its-map-shows.md) | A computer fleet judges a sea out of sight by the beasts its map shows | 2026-12-06 | Confirmed |
| [R-240](R-240-a-computer-realm-picks-its-research-lead-from-its-own-input.md) | A computer realm picks its research lead from its own input | 2026-12-07 | Confirmed |
| [R-241](R-241-a-computer-realm-gives-a-realm-it-never-met-no-creed.md) | A computer realm gives a realm it never met no creed | 2026-12-07 | Confirmed |
| [R-242](R-242-a-computer-realm-remembers-the-battles-it-fought-on-its-own-record.md) | A computer realm remembers the battles it fought on its own record | 2026-12-07 | Confirmed |
| [R-243](R-243-a-computer-hunter-forecasts-a-rival-hero-with-his-realms-race-and-creed-as-it-knows-them.md) | A computer hunter forecasts a rival hero with his realm's race and creed as it knows them | 2026-12-07 | Confirmed |
| [R-244](R-244-a-computer-realm-takes-a-reckoning-claimants-crown-as-empty-only-on-word-of-its-kings-fall-and-no-heir-seen.md) | A computer realm takes a Reckoning claimant's crown as empty only on word of its king's fall and no heir seen | 2026-12-08 | Confirmed |
| [R-312](R-312-the-computer-realms-spread-dread-simply-and-never-attack-by-night.md) | The computer realms spread dread simply | 2026-12-11 | Confirmed |
| [R-329](R-329-the-computer-realms-bind-the-bones.md) | The computer realms bind the bones | 2026-12-12 | Confirmed |
| [R-409](R-409-a-computer-realm-releases-a-hero-it-cannot-pay-only-as-a-very-last-resort.md) | A computer realm releases a hero it cannot pay only as a very last resort | 2026-12-16 | Superseded |
| [R-410](R-410-a-computer-realm-never-releases-a-hero.md) | A computer realm never releases a hero, even one it cannot pay | 2026-12-17 | Confirmed |
| [R-411](R-411-a-neutral-computer-realm-has-word-of-a-rival-king-before-its-host-attacks-him.md) | A Neutral computer realm has word of a rival king before its host attacks him | 2026-12-17 | Confirmed |
| [R-412](R-412-a-neutral-computer-realm-lays-an-embargo-only-while-its-land-is-safe.md) | A Neutral computer realm lays an Embargo only while its land is safe | 2026-12-17 | Confirmed |
| [R-413](R-413-a-computer-realms-king-of-melee-three-or-more-has-no-flee-in-his-fight-plan.md) | A computer realm's king of Melee 3 or more has no Flee in his fight plan | 2026-12-17 | Confirmed |
| [R-414](R-414-a-computer-realm-raises-a-second-host-once-its-king-leads-six-companies.md) | A computer realm raises a second host once its king leads six companies | 2026-12-17 | Confirmed |
| [R-415](R-415-an-undead-computer-realm-blights-any-land-taxed-five-or-less.md) | An Undead computer realm blights any land taxed 5 or less | 2026-12-17 | Confirmed |
| [R-416](R-416-a-computer-realm-garrisons-poor-land-before-it-blights-it-and-consecrates-a-conquest-the-turn-it-falls.md) | A computer realm garrisons poor land before it blights it, and consecrates a conquest the turn it falls | 2026-12-17 | Confirmed |
| [R-417](R-417-the-necromancers-of-an-undead-computer-realm-raise-the-dead-in-every-phase-to-spare.md) | The necromancers of an Undead computer realm raise the dead in every phase to spare | 2026-12-17 | Confirmed |
| [R-418](R-418-a-divine-computer-realm-crusades-only-against-a-foe-it-attacks-that-turn.md) | A Divine computer realm crusades only against a foe it attacks that turn | 2026-12-17 | Confirmed |
| [R-419](R-419-a-divine-computer-realms-host-goes-up-to-two-provinces-to-recruit-on-holy-ground.md) | A Divine computer realm's host goes up to two provinces to recruit on holy ground | 2026-12-17 | Confirmed |
| [R-420](R-420-a-good-computer-realms-king-swears-the-vow-of-the-banner.md) | A Good computer realm's king swears the Vow of the Banner | 2026-12-17 | Confirmed |
| [R-421](R-421-a-good-computer-realms-lone-heroes-garrison-its-empty-land-peoples-land-first.md) | A Good computer realm's lone heroes garrison its empty land, people's land first | 2026-12-17 | Confirmed |
| [R-422](R-422-a-druidic-computer-realm-grows-the-wild-for-a-host-with-an-enemys-land-near.md) | A Druidic computer realm grows the wild for a host with an enemy's land near | 2026-12-17 | Confirmed |
| [R-423](R-423-a-pagan-computer-realm-wakes-its-ritual-sites-before-it-raises-companies.md) | A Pagan computer realm wakes its ritual sites before it raises companies | 2026-12-17 | Confirmed |
| [R-424](R-424-a-computer-hero-with-no-host-calls-the-wild-hunt-only-to-win-land.md) | A computer hero with no host calls the Wild Hunt only to win land | 2026-12-17 | Confirmed |
| [R-425](R-425-a-pagan-computer-realm-calls-the-mist-and-steps-the-ley-only-for-a-fight.md) | A Pagan computer realm calls the mist and steps the ley only for a fight | 2026-12-17 | Confirmed |
| [R-426](R-426-every-lone-hero-of-an-evil-computer-realm-lays-terror-its-enemies-land-first.md) | Every lone hero of an Evil computer realm lays Terror, its enemies' land first | 2026-12-17 | Confirmed |
| [R-448](R-448-a-wanderers-slip-past-a-realms-watch-is-not-kept-for-its-computer-realm.md) | A wanderer's slip past a realm's watch is not kept for its computer realm | 2026-12-04 | Confirmed |
| [R-462](R-462-a-computer-host-that-stepped-along-the-ley-and-fought-no-battle-stays-off-the-ley-the-next-turn.md) | A computer host that stepped along the ley and fought no battle stays off the ley the next turn | 2026-12-20 | Confirmed |
| [R-463](R-463-a-computer-realms-quick-force-estimate-counts-beast-mastery-and-home-of-the-wild-where-it-knows-the-ground.md) | A computer realm's quick force estimate counts Beast mastery, and Home of the Wild where it knows the ground | 2026-12-20 | Confirmed |
| [R-464](R-464-a-computer-evil-kings-first-step-into-land-he-attacks-is-a-night-attack.md) | A computer Evil king's first step into land he attacks is a Night Attack | 2026-12-20 | Confirmed |
| [R-475](R-475-a-computer-king-lends-his-arm-to-the-hero-who-leads-the-most-companies.md) | A computer king lends his arm to the hero who leads the most companies | 2026-12-20 | Confirmed |
| [R-481](R-481-a-computer-mage-hides-his-king-standing-with-him.md) | A computer mage hides his king standing with him | 2026-12-21 | Confirmed (open question) |
| [R-488](R-488-the-computer-realms-raise-any-body-they-can-afford.md) | The computer realms raise any body they can afford | 2026-12-21 | Confirmed |
| [R-494](R-494-a-computer-realms-name-comes-from-the-list-for-its-creed-and-race.md) | A computer realm's name comes from the list for its creed and race | 2026-12-21 | Confirmed |
| [R-495](R-495-computer-realms-and-kings-keep-clear-of-the-players-names.md) | Computer realms and kings keep clear of the players' names | 2026-12-21 | Confirmed |

### The words players read: reports, the order form and the rulebooks

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-005](R-005-rulebook-secrecy.md) | What the rulebook never names | 2026-09-18 | To confirm |
| [R-022](R-022-titles-card-order.md) | The Titles card lists your titles first | 2026-09-21 | Confirmed |
| [R-038](R-038-no-primal-in-player-text.md) | "Primal" is not a word players read | 2026-09-23 | Confirmed |
| [R-114](R-114-hints-not-names.md) | The rulebooks may hint at mastery, never name it | 2026-10-15 | Confirmed |
| [R-122](R-122-the-army-card-takes-a-druid-shortfall-off-as-the-battle-does.md) | The army card takes a Druid shortfall off as the battle does | 2026-11-02 | Confirmed |
| [R-125](R-125-three-forecasts-follow-the-turn.md) | Three forecasts follow the turn: the Loremaster's Explore, a spare Traveller's Cloak and a Naval 8 hero's ships | 2026-10-31 | Confirmed |
| [R-127](R-127-the-losses-tally-follows-the-battle.md) | The losses tally follows the battle | 2026-11-05 | Confirmed |
| [R-128](R-128-the-march-forecast-follows-the-turn.md) | The march forecast follows the turn | 2026-11-05 | Confirmed |
| [R-129](R-129-what-the-order-form-says-a-hero-will-hold-follows-the-turn.md) | What the order form says a hero will hold follows the turn | 2026-11-05 | Confirmed |
| [R-130](R-130-steal-is-offered-on-the-thief-the-turn-counts.md) | Steal is offered on the Thief the turn counts | 2026-11-05 | Confirmed |
| [R-131](R-131-the-creed-orders-notes-follow-the-turn.md) | The creed orders' notes follow the turn | 2026-11-05 | Confirmed |
| [R-132](R-132-four-more-creed-orders-notes-follow-the-turn.md) | Four more creed orders' notes follow the turn | 2026-11-05 | Confirmed |
| [R-133](R-133-the-blood-offerings-rows-follow-the-turn.md) | The Blood Offering's rows follow the turn | 2026-11-05 | Confirmed |
| [R-134](R-134-the-gold-ledger-and-the-practice-note-follow-the-turn.md) | The gold ledger and the practice note follow the turn | 2026-11-05 | Confirmed |
| [R-135](R-135-the-hero-cards-figures-follow-the-turn.md) | The hero card's figures follow the turn | 2026-11-05 | Confirmed |
| [R-136](R-136-the-texts-that-said-otherwise-follow-the-game.md) | The texts that said otherwise follow the game | 2026-11-05 | Confirmed |
| [R-137](R-137-a-guardians-brute-strength-reads-as-it-fights.md) | A guardian's brute strength reads as it fights | 2026-11-05 | Confirmed |
| [R-139](R-139-the-rulebooks-footers-say-when-their-rules-last-changed.md) | Each rulebook's footer says when its rules last changed | 2026-10-31 | Confirmed |
| [R-167](R-167-the-spy-orders-odds-are-written-as-the-turn-gives-them.md) | The Spy order's odds are written as the turn gives them | 2026-11-15 | Confirmed |
| [R-168](R-168-seven-more-texts-follow-the-game.md) | Seven more texts say what the turn does | 2026-11-15 | Confirmed |
| [R-169](R-169-the-march-6-note-counts-the-companies-he-will-lead.md) | The Explore note counts March 6's share on the companies he will lead | 2026-11-15 | Confirmed |
| [R-170](R-170-the-order-form-hands-over-the-company-the-turn-does.md) | A hand-over that names a kind of company moves the one the turn moves, on the order form too | 2026-11-15 | Confirmed |
| [R-171](R-171-the-order-form-shows-hand-overs-at-sea-as-the-turn-does.md) | The order form shows hand-overs and Pick Ups at sea as the turn does them | 2026-11-15 | Confirmed |
| [R-173](R-173-the-call-to-arms-note-names-muster-rolls-chance.md) | The Call to Arms note names Muster Rolls' chance of an Average company | 2026-11-15 | Superseded |
| [R-175](R-175-the-hire-list-says-a-heros-price-and-his-wage-under-granaries.md) | Under Granaries the hire list says a hero's price and his wage after it | 2026-11-15 | Confirmed |
| [R-176](R-176-enslaves-tax-cut-says-this-turn-and-the-next-3.md) | Enslave's tax cut is written as "this turn and the next 3" | 2026-11-15 | Superseded |
| [R-183](R-183-a-heros-battlecry-holds-at-most-200-letters.md) | A hero's battlecry holds at most 200 letters | 2026-10-31 | Confirmed |
| [R-187](R-187-a-line-seen-in-a-province-or-in-a-battle-names-its-province.md) | A line seen in a province or in a battle names its province | 2026-11-21 | Confirmed |
| [R-188](R-188-a-line-told-to-the-whole-world-names-no-province.md) | A line told to the whole world names no province | 2026-11-22 | Confirmed |
| [R-202](R-202-the-hire-list-gives-the-wage-the-turn-charges-whichever-discovery-cuts-it.md) | The hire list gives the wage the turn charges, whichever discovery cuts it | 2026-12-05 | Confirmed |
| [R-223](R-223-the-thrones-and-the-cartographers-boards-round-every-share-down.md) | The Throne's and the Cartographer's boards round every share down | 2026-12-05 | Confirmed |
| [R-224](R-224-the-order-form-shows-a-dash-for-a-hero-hired-this-turns-maximum-hp.md) | The order form shows a dash for the maximum HP of a hero hired this turn | 2026-12-05 | Confirmed |
| [R-231](R-231-the-rulebook-names-the-five-elementals-with-their-strength.md) | The rulebook names the five Elementals with their strength | 2026-12-05 | Confirmed |
| [R-232](R-232-every-hire-line-and-the-hired-heros-card-give-the-price-then-the-wage.md) | Every hire line and the hired hero's card give the price, then the wage | 2026-12-05 | Confirmed |
| [R-233](R-233-a-battle-names-a-realms-garrison-and-a-provinces-neutral-defenders-one-way-each.md) | A battle names a realm's garrison and a province's neutral defenders one way each | 2026-12-05 | Decided, not built |
| [R-234](R-234-they-crumble-when-two-or-more-skeletal-companies-crumble.md) | "They crumble" when two or more skeletal companies crumble | 2026-12-05 | Confirmed |
| [R-245](R-245-the-recruit-armies-list-shows-each-units-move-in-your-realm.md) | The Recruit Armies list shows each unit's move in your realm | 2026-12-07 | Confirmed |
| [R-249](R-249-a-heros-maximum-hp-changing-outside-a-fight-names-its-cause.md) | A hero's maximum HP changing outside a fight names its cause | 2026-12-07 | Confirmed |
| [R-251](R-251-a-name-in-the-report-is-tinted-by-what-it-names.md) | A name in the report is tinted by what it names | 2026-12-07 | Confirmed |
| [R-453](R-453-primal-accord-and-primal-fury-are-wild-accord-and-wild-fury.md) | Primal Accord and Primal Fury are Wild Accord and Wild Fury | 2026-12-19 | Confirmed |
| [R-454](R-454-every-skeletons-end-reads-their-bones-crumble-to-dust.md) | Every skeleton's end in battle reads "Their bones crumble to dust." | 2026-12-19 | Confirmed |
| [R-455](R-455-a-company-raised-in-a-battle-counts-into-its-sides-losses-total.md) | A company raised or summoned in a battle counts into its side's losses total | 2026-12-19 | Confirmed |
| [R-456](R-456-the-home-defence-line-names-the-item-that-lifts-it.md) | The home-defence line names the item that lifts it | 2026-12-19 | Confirmed |
| [R-459](R-459-the-rest-line-names-its-causes-beyond-the-base-without-numbers.md) | The Rest line names its causes beyond the base, without numbers | 2026-12-19 | Confirmed |
| [R-460](R-460-turn-0s-refusal-of-an-empty-seat-says-the-next-player-to-join-takes-it.md) | Turn 0's refusal of an empty seat says the next player to join takes it | 2026-12-19 | Confirmed |
| [R-461](R-461-a-rulebooks-date-is-the-day-a-change-to-its-own-file-merged-into-main.md) | A rulebook's date is the day a change to its own file merged into main | 2026-12-19 | Confirmed |
| [R-465](R-465-a-barrow-a-realm-knows-shows-on-its-map-as-a-drawn-mound.md) | A barrow a realm knows shows on its map as a drawn mound | 2026-12-20 | Confirmed |
| [R-466](R-466-the-chronicles-barrow-line-keeps-its-coffin-and-reads-as-a-plain-line.md) | The Chronicle's barrow line keeps its ⚰ and reads as a plain line | 2026-12-20 | Confirmed |
| [R-467](R-467-a-heros-name-in-his-chronicle-heading-lights-the-province-he-stands-in.md) | A hero's name in his Chronicle heading lights the province he stands in | 2026-12-20 | Confirmed |
| [R-468](R-468-a-heros-chronicle-bar-is-his-orders-bar-without-the-arrows.md) | A hero's Chronicle bar is his Orders bar without the arrows | 2026-12-20 | Confirmed |
| [R-469](R-469-every-minimise-button-in-the-turn-report-sits-left-of-its-title.md) | Every minimise button in the turn report sits left of its title | 2026-12-20 | Confirmed |
| [R-505](R-505-an-empty-deadline-reads-a-dash.md) | An empty deadline reads "—" | 2026-12-24 | Confirmed |

### Accounts, the GMs, dispatches and the Hall of Fame

| Ruling | Title | Decided | Status |
|---|---|---|---|
| [R-004](R-004-one-map-on-every-screen.md) | Desktop and phone show one map | 2026-09-18 | To confirm |
| [R-062](R-062-join-screen-briefing.md) | The join-screen briefings stay short and current | 2026-09-27 | Confirmed |
| [R-066](R-066-dispatches.md) | Dispatches between players | 2026-09-27 | Confirmed |
| [R-068](R-068-archive-a-game.md) | Archive a game instead of deleting it | 2026-09-27 | To confirm (open question) |
| [R-070](R-070-hall-of-fame-is-public.md) | The Hall of Fame is public | 2026-09-27 | To confirm |
| [R-071](R-071-safe-start.md) | Safe Start games | 2026-09-29 | To confirm |
| [R-073](R-073-private-dispatches.md) | Private dispatches are private; players report | 2026-09-29 | Confirmed |
| [R-074](R-074-dispatch-limits.md) | Dispatch limits | 2026-09-29 | Confirmed |
| [R-075](R-075-eliminated-realms-dispatches.md) | Eliminated realms and dispatches | 2026-09-29 | Confirmed (open question) |
| [R-078](R-078-overtures-count-as-meeting.md) | An overture introduces the sender | 2026-10-08 | Confirmed |
| [R-087](R-087-hall-of-fame-realm-bests.md) | The Hall of Fame keeps every realm's best | 2026-10-09 | Confirmed |
| [R-097](R-097-game-masters-and-the-overlord.md) | Game Masters and the Overlord | 2026-10-11 | Confirmed |
| [R-098](R-098-players-found-by-name.md) | GMs find players by name, never by email | 2026-10-11 | Confirmed |
| [R-099](R-099-statistics-and-hall-of-fame-editing.md) | Who sees statistics and edits the Hall of Fame | 2026-10-11 | Confirmed |
| [R-189](R-189-the-gm-page-names-each-creed-order-as-its-row-does.md) | The GM page names each creed order as its row does | 2026-11-22 | Confirmed |
| [R-292](R-292-the-hall-of-fame-counts-titles-a-record-gives-as-a-number-as-that-many.md) | The Hall of Fame counts titles a record gives as a number as that many | 2026-12-11 | Confirmed |
| [R-293](R-293-an-account-with-no-name-and-no-address-is-stopped-with-a-plain-message.md) | An account with no name and no address is stopped with a plain message | 2026-12-11 | Confirmed |
| [R-294](R-294-a-player-signed-out-mid-load-or-a-portal-that-fails-to-start-is-told-in-plain-words.md) | A player signed out mid-load, or a portal that fails to start, is told in plain words | 2026-12-11 | Confirmed |
| [R-295](R-295-a-portal-screen-handed-malformed-data-shows-a-plain-error-in-its-place.md) | A portal screen handed malformed data shows a plain error in its place | 2026-12-11 | Confirmed |
| [R-445](R-445-turn-0-seats-the-computer-realms-in-the-lowest-free-seats-and-refuses-a-seat-left-empty.md) | Turn 0 seats the computer realms in the lowest free seats, and refuses a seat left empty | 2026-12-19 | Confirmed |
| [R-447](R-447-the-gms-statistics-tab-names-each-order-as-its-row-does.md) | The GM's Statistics tab names each order as its row does | 2026-11-24 | Confirmed |
