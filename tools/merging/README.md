# The merge helpers

Shell helpers for a maintainer who merges pull requests and watches their deploy. They are zsh, not TypeScript, because no build runs them: you load them into your own shell by hand. A unit test runs them in zsh with a stand-in `gh` and `git`, which is why CI's unit job installs zsh.

## Its command

- `source tools/merging/kc-merge.zsh`, then the commands its first lines describe.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: no tool: a maintainer, by hand.

## How to use it

No topic file in `docs/architecture/` covers it: the first lines of `kc-merge.zsh` are its how-to.
