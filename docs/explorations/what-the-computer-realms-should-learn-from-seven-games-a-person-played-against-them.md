# What the computer realms should learn, from seven games a person played against them

## 1. The proposal

A numbered list of changes to how the computer realms play, for the maintainers to pick from. None is built. No rule
of the game changes, and no alignment's ability: each is a choice a computer realm makes.

It comes from seven seeded games in which Claude played realm 0 as a person would, one of each alignment, against
computer realms, and from the balance games played before and after the batch of 15 December (the creed orders'
purse, holy war in the battle estimates, Trade Pact on an ally's land).

## 2. Its state

Open. Each suggestion a maintainer accepts becomes a backlog row.

## 3. The questions for the maintainers

1. Which suggestions of section 6 should be built, and in what order? The recommendation is A1, A2 and A3 first, as
   one batch: they are what nearly every game showed.
2. Should the Neutral suggestions (N1 to N5) come before the general ones? They are the only ones aimed at the
   alignment that wins least, but A1 to A3 help a Neutral realm too.

Touches: `src/engine/bots/`, the bots' weights, the balance baseline. No ruling.

## 4. Every rule it changes

None. The suggestions change which orders a computer realm gives, never what an order does.

## 5. How it was measured

**The seven games.** Matrix games `scripted-00` to `scripted-06` (seeds 1048 to 1054), realm 0, turns 2 to 9, played
with `npm run claude-turn` from the realm's own report, view and form, on the batch's build. Each replays to the same
end. Realm 0 was Undead, Divine, Good, Druidic, Neutral, Pagan and Evil in turn. A person's realm ended turn 9 with 9
to 20 provinces in every game; the computer realms it met held 0 to 9.

What the seven players saw, each from their own reports only, so a cause is a guess where it says so:

| What the computer realms did | Seen in |
|---|---|
| Left taken land, holy ground and capitals with no company or one: provinces fell to a single march | 6 games (the seventh met no realm closely) |
| Declared war with 0 to 11 gold, often on a richer realm they could not reach, then sent no host | 5 games |
| Treasury at 0 to 2 gold from about turn 5; soon after, heroes and kings "leading no armies" (unpaid companies disbanding is a guess) | 5 games |
| Many heroes hired, most with no companies, standing for turns in another realm's land doing nothing seen | 6 games |
| A king or hero attacked a far stronger defender, some twice or three times in the same place (one company against five; 51 against 130) | 4 games |
| Kept every company with the king | 2 games |
| Never hunted a lone enemy hero in their land (spies, Terror-layers, scouts) | 2 games |
| Cleared few lairs and made few discoveries | 1 game |

What they did well: kings train Tactical high and defend well with it; heroes cast before battle; a king walks into
land left empty the same turn; weak commanders refuse duels.

**The balance games** (48 computer-played games, before → after the batch): the creed orders are given far more often
(Blight the Land in 6% → 68% of Undead realms' games, a rite in 39% → 90% of Pagan ones, Grow the Wild in 3% → 55% of
Druidic ones). Games won: Divine 17% → 10%, Good 19% → 26%, Druidic 29% → 19%, Neutral 6% → 10%, Pagan 23% → 26%, Evil
19% → 23%, Undead 16% → 13%, none beyond the noise. One clear change: Divine realms hold land at turn 20 in 60% of
their games, from 83%.

**The Neutral alignment's weakness, as the games show it.** In the hand-played game the Neutral realm was the
strongest of the seven: 20 provinces and 54% of the world's tax at turn 9. Ten Trade Pacts (90 gold) bought 41 points
of tax with no battle, and the guards the pacts freed became 15 mercenary bands, hired for 25 gold, which were the
whole field army. So the alignment is not weak in a person's hands. What the player saw go wrong, and what the
Neutral computer realms in two other games did:

- Bought land stands empty, because the freed guard walks away. Rival kings walked into four bought provinces within
  a turn. The realm fell from 7 provinces to 5 in turn 5; the player judged that this is where a computer realm loses.
- Its own companies fight at ×1.2, hired bands at ×1.5; rivals had kinship and Tactical 5. Its one attack on a rival
  king without scouting lost 243 to 510.
- A Neutral computer realm took open sea (tax 1) before buying the unclaimed land beside its capital (tax 4 and 3,
  for 8 and 6 gold), kept one company in its capital with an enemy host landed beside it, and paid six heroes who led
  nothing.
- Embargo, Ransom, the Guilds and the deserters earned the player nothing in eight turns. The balance games agree:
  Neutral computer realms make 3.5 pacts a game, hire a band at the League's price 1.4 times, and end a turn with
  about 90 phases in which a hero had nothing else to do.

## 6. The options and the recommendation

Each: what changes, what a player would see, how sure, and how to judge it (the league, version against version, and
the balance report).

**For every alignment**

- **A1. Garrison what you hold.** One cheap company in each province taken, more in the capital and on holy ground,
  before the host moves on; the king's host comes home when an enemy host stands within two provinces of the capital.
  Seen: a person takes fewer provinces by walking in. Sure (6 games). Judge: "holds land at turn 20" rises.
- **A2. No war without the means.** Declare war only with gold for a season's wages after it, a host that can reach
  the realm, and not on a second realm while one war stands. Sure (5 games). Judge: fewer wars that end with no battle.
- **A3. Keep wages under taxes.** Hire a hero only when there are companies for him to lead; never let the treasury
  reach 0 with wages due; disband by choice before the shortfall chooses. Likely (the treasuries are sure, the cause a
  guess). Judge: "gold unspent" stays above 0; fewer heroes with nothing to do.
- **A4. Read the last battle.** No attack at under even odds on a host that beat this one last phase; after losing
  half its companies a host goes home. Sure (4 games). Judge: fewer battles lost as the attacker.
- **A5. Give a lone hero a job.** In this order: buy or claim, cast on a host about to fight, hunt an enemy's lone
  hero in its own land, practise beside a better hero, clear a weak lair, research. Never stand in a rival's land with
  no order. Likely. Judge: "phases with nothing else to do" falls.
- **A6. A second host.** Once the king leads six companies, the next go to a second hero. Likely: a second host decided three of the person's own games.
- **A7. A fight plan for the king.** A king with Melee 3 or more fights and refuses to flee a duel he is likely to
  win; a weak one refuses the duel. A hunch from the scripted realm's own starting plan ("fire, flee"); check first
  what plans the computer realms set.

**For each alignment's own orders** (what a person found worth its price)

- **U1. Undead: Blight only land taxed 5 or less**, and order it straight after the march; raise the dead where the
  last battle was fought and at a barrow every turn; Bind the Bones only with gold to spare.
- **D1. Divine: Consecrate the phase after a province falls; recruit on holy ground, not at the capital** (the levies
  come as Veterans); proclaim the crusade the phase before the attack. With A1 this answers the Divine realms' lost land.
- **G1. Good: spend on garrisons and a second column**; swear the Vow of the Banner on the king.
- **W1. Druidic: Grow the Wild only where a host of beasts will stand**, and not before about turn 6.
- **P1. Pagan: the Rite of Awakening first, before companies; the Wild Hunt for a hero with no host**; no Call the
  Mist or step along the ley without a fight to win by it (the computer realms now give 4.5 and 4.3 a game).
- **E1. Evil: lone heroes lay Terror** on rivals' land turn after turn (45% of the player's income for 9 gold of wages).

**For the Neutral alignment** (how it is played; none of its rules changes)

- **N1. Buy land first.** From turn 2, every hero with no host buys the cheapest unclaimed land in reach, before any
  company is recruited and before any sea is claimed.
- **N2. Hire the freed bands.** Every band that reaches the capital is hired that turn, before home recruits.
- **N3. Cover what you buy.** No pact beside a rival host unless a host of its own can stand there; one host on Defend
  by the richest bought land once a rival king is within two provinces.
- **N4. Spy before attacking a king** (the Broker's report), and prefer to meet a stronger host as the defender.
- **N5. Leave Embargo, Ransom and the Guilds until the land is safe.**

**Recommendation.** A1, A2, A3 as one batch, then N1 to N3, then A4 and A5, then the alignments' own. A1 to A3 are
what lost the computer realms every game a person played, whatever the alignment.

## 7. The spec

For the maintainers to fill once they choose: one backlog row a suggestion accepted, through `ordering-the-backlog`.
