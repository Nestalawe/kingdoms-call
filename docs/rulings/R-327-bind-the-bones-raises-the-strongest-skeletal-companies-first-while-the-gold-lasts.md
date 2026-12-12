# R-327: Bind the Bones raises the strongest skeletal companies first, while the gold lasts

- **Decided:** 2026-12-12, a maintainer
- **Status:** Confirmed
- **Source:** Question 277 (B-09g's plan, 12 December 2026): when the treasury can't pay for every company, is Bind the Bones refused, or do as many rise as the gold pays? Answer: as many as the treasury can afford, the strongest first, one at a time, until the money runs out.
- **Enforced by:** [`bind-the-bones-raises-the-strongest-skeletal-companies-with-the-king-a-tier-each-while-the-gold-lasts`](../../tests/unit/bind-the-bones-raises-the-strongest-skeletal-companies-with-the-king-a-tier-each-while-the-gold-lasts.test.ts)

Bind the Bones is an Undead king's order, once a turn (R-256). Each skeletal company in his province (his host, his
realm's garrison there, his realm's other heroes' hosts there) rises one quality tier, up to Crack, for 2g a company.
When the treasury can't pay for all, the strongest rise first: the highest tier first. A Crack or Elite company, and a
living one, is passed over and costs nothing. When no company can rise, or the treasury can't pay for one, the order
is refused, nothing is paid and the king's order is not spent: he may give it again later that turn.

The builder's reading, for a maintainer to confirm: between two companies of the same tier, the stronger kind rises
first, then the king's own host, the garrison, and the other heroes' hosts.

Example: King Morth stands in Barrowmere with three Average skeletal companies and one Veteran, and Grimholt holds 5g.
The Veteran rises to Crack, then one Average to Veteran: 4g paid, 1g left.

In the maintainer's words: "Bind the Bones only increases units the realm's treasury can afford to. If it doesn't have enough money to affect every led unit, it affects the strongest units first, one at a time, until the money runs out"
