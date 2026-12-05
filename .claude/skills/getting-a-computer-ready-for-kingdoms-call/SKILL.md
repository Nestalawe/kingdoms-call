---
name: getting-a-computer-ready-for-kingdoms-call
description: Use when a maintainer sets up a new computer for Kingdoms Call, asks whether theirs is ready, or a tool refuses to run (the wrong Node version, git or the GitHub tool missing or signed out, a hook error, a check that fails only on their computer). Works through the owner's checklist one item at a time, checks each, helps install what is missing, and reports what still fails.
---

# Getting a computer ready for Kingdoms Call

The checklist, each item's way to get it and its check, is in
[the owner's how-to](../../../docs/ways-of-working/the-owners-how-to-getting-a-computer-ready-once-then-making-a-change-every-time.md#the-checklist).
This skill gives the order.

1. **Say what you will do** in plain words: one item at a time, and what the person will click.
2. **Run each item's check first**, in the checklist's order. A check that passes: say so, and go on.
3. **A check that fails:** say what is missing and why it is needed, in one line. Install it the checklist's way, with
   the person clicking any installer or sign-in. Never by another way that seems quicker (the tools refuse any Node
   but the exact one in `.nvmrc`). Then run the check again.
4. **Nothing private leaves the computer:** a password, a token or an e-mail address stays out of every file and
   commit ([CLAUDE.md](../../../CLAUDE.md#rules), "Never" 4).
5. **A check that still fails** (most likely the tests or the hooks on Windows): never change a test, a setting or a
   hook to make it pass ([CLAUDE.md](../../../CLAUDE.md#rules)). Write what failed: the command, its last lines of
   output, the computer (Windows or Mac, its version) and the Node version. The person passes it to the other
   maintainer.
6. **Report** the checklist with each item's result: ready, installed now, or still failing (and what was written for
   the other maintainer). Then the next step: `/making-a-change`.
