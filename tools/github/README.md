# The balance report's comment

Posts the balance matrix's report as a comment on a pull request, and edits it on later pushes. The workflow `balance-report.yml` runs main's copy of it with plain Node, never the pull request's, which is why this folder keeps its own `package.json` and its name.

## Its command

- `node tools/github/balance-comment.ts post` and `node tools/github/balance-comment.ts warn`, run by the workflow.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: no tool: the workflow `balance-report.yml`.

## How to use it

[The balance matrix](../../docs/architecture/the-balance-matrix.md).
