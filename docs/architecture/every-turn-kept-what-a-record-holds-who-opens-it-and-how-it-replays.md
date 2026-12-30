# Every turn kept: what a record holds, who opens it and how it replays

A turn overwrites the world it was played from. So the database keeps a record of each turn, from which the engine plays
it again exactly: the same world, reports and GM's log.

## What a record holds

| Table | Holds |
|---|---|
| `kept_turns` | The list: the game, the turn, when it ran, the page's build, the kept world's `schemaVersion`, the hash of the result, the size in bytes |
| `kept_turn_contents` | `state` (the world just before the turn, as JSON text), `slots` (the realms' orders, as JSON text) and `seed` (the turn's dice) |

- **`state` and `slots` are text, never `jsonb`.** `jsonb` puts an object's fields in an order of its own, and the
  engine's play depends on their order ([Order is data](../traps.md#order-is-data)).
- **`slots`** is a list, in the order the turn loaded the realms: each realm's `player_index`, `bot` (a computer realm or
  not) and `orders`. It names no account.
- **`result_hash`** is the SHA-256 of the world the turn made, before the page stamps the run's time on it. A replay
  checks itself against it.
- **The seed is with the contents, not the list:** it could hint at later dice.
- A turn number may have more than one record.

## How it is written

`save_turn()` is the only way in; no API role writes either table. In one transaction, it moves the game on one turn, only
if the game is still on the turn that was played, then keeps the turn. It answers:

| Answer | The game | The record |
|---|---|---|
| `kept` | moved on | kept |
| `not_kept` | moved on | none: keeping never costs a turn |
| `moved_on` | unchanged: another tab or device ran the turn | none |

An error, a timeout too, undoes everything. Only the game's GM, while still a Game Master, or the Overlord may call it.

**The GM page** (`saveTheTurnAndKeepIt`, `src/ui/gm/turn-shell.ts`) saves every turn this way. It takes what the turn is played
from before playing it (`src/ui/gm/the-record-of-a-turn-its-world-its-orders-and-its-seed.ts`), and tells the GM after
each turn that it was kept, or that it ran but wasn't. It **copes** with a database that has no `save_turn()`: it saves
the turn the way it was saved before turns were kept, with no record, and says so. A page opened before turns were kept
keeps none until it is reloaded. Turn 0 has no record: the world it makes is turn 1's `state`.

## Who opens a record

- **The list:** the game's GM and the Overlord.
- **The contents** (`may_open_kept_turn()`): the Overlord, always; the game's GM, always if they hold no realm in the game,
  and only once the game is over if they do. The contents are every rival's secrets. This is no complete lock: a GM's
  page loads the whole world to run a turn.
- **Players and visitors:** nothing, during the game or after it.
- Deleting a game deletes its records.

The access rules' tests: `supabase/tests/database/24_kept_turns.test.sql`.

## How it replays

Hand `resolveTurn` (`src/engine/run-turn.ts`) the `state`, a row a slot (its `player_index`, its `orders`, and a
`user_id` unless it is a computer realm), the turn and the `seed`. **Only the build that played the turn plays it again
exactly:** a later build loads the world and plays it by its own rules. The test:
`tests/unit/a-turns-record-holds-what-the-engine-plays-the-turn-again-from.test.ts`.
