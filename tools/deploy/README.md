# The deploy's helper

Keeps the previous deploy's files in the new one, so a player whose browser still holds an older page finds the files it names. The deploy's and staging's workflows run it with plain Node, right after the build and before the upload. That is why this folder keeps its own `package.json`, and why the folder's name stays as the workflows write it.

## Its command

- `node tools/deploy/keep-the-previous-deploys-files.ts site/ --previous <folder>` (or `--live <url>`).

## What it uses, and what uses it

- It uses: no other tool.
- Used by: no tool: the workflows `deploy.yml` and `staging.yml`.

## How to use it

[A deploy keeps the files a cached page names](../../docs/architecture/the-build-from-src-to-site.md#a-deploy-keeps-the-files-a-cached-page-names).
