# R-181: A wandering hero charmed into service gives no mastery orders in the turn of the charm

- **Decided:** 2026-11-15, a maintainer
- **Status:** Confirmed
- **Source:** Question 49: may a wandering hero charmed into service be given his mastery orders and mastery spells in the turn of the charm? Answer: option 1, no: from the next turn he is an ordinary hero.
- **Enforced by:** [`order-dispatch-called-directly`](../../tests/unit/order-dispatch-called-directly.test.ts) ("… by a wanderer swayed into the realm by a charm this turn: refused as for a hero who joined this turn, not spent")

In the turn a wandering hero is charmed into your service, you don't know his levels yet, so he may be given no
mastery orders (Vanish, Grand Heist, …) and no mastery spells, as for a hero hired that turn
([R-048](R-048-heroes-not-yet-joined.md)). From the next turn he is an ordinary hero, and the rulebook says so ("from
the next turn"). Example: Mira the Grey-Eyed, a wandering hero with Thief 9, is charmed into Lord Thorn's service in
Spring: for the rest of that turn she can't be ordered to Vanish. The order form hides those orders, and the turn
refuses them with the line it gives a hero hired that turn ("has only just joined the realm — a mastery must wait
until next turn").

The question was: Mira the Grey-Eyed is charmed into your service in Spring; the form doesn't offer her mastery orders
that turn. Option 1: "no masteries in the turn she is charmed, as the form does today; from the next turn she is an
ordinary hero; the rulebook says 'from the next turn'".

In the maintainer's words: "(1)"
