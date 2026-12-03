# The world-making's stage list

A library, not a command. It reads the stages that make a new world (the map, the realms, the lairs and so on) from their list in `src/`, in their order, each with the file its function comes from. The world proof and the ratchet both read the list this way, so neither keeps a copy.

## Its command

- None: it is a library.

## What it uses, and what uses it

- It uses: no other tool.
- Used by: [`the-ratchet/`](../the-ratchet/README.md) and [`proof/`](../proof/README.md).

## How to use it

[The world's making: its stages and their files](../../docs/architecture/the-worlds-making-its-stages-their-files-and-how-a-stage-is-moved-into-one.md).
