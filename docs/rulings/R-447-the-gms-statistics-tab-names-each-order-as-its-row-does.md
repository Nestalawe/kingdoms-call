# R-447: The GM's Statistics tab names each order as its row does

- **Decided:** 2026-11-24 or before, a maintainer
- **Status:** Confirmed
- **Source:** Answer 134 of the maintainers, recorded only as the backlog's row B-22 gives it (added on
  24 November 2026): the GM's Statistics tab names each order as its row does, "Send Item" for its own "Give item". The
  question's own text and the maintainer's own words are not in this repository.
- **Enforced by:** [`the-gms-statistics-tab-names-each-order-by-its-rows-name`](../../tests/static/the-gms-statistics-tab-names-each-order-by-its-rows-name.test.ts), [`the-gms-statistics-tab-shows-and-exports-the-statistics-on-the-values-handed-it`](../../tests/unit/the-gms-statistics-tab-shows-and-exports-the-statistics-on-the-values-handed-it.test.ts)

The GM's Statistics tab labels each order's bar with the order's own name, read from the order's row in content, so the
tab and the order form never name an order two ways.

Example: the GM counts the items sent this turn under "Send Item", the name a player picks on the order form, not
"Give item".
