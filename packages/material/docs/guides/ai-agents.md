---
title: For AI agents
description: Where the guides, component pages, API reference, examples and spec live in node_modules, for coding agents working in your project.
order: 11
---

# For AI agents

Everything on this site ships inside the package, as Markdown and TypeScript.
A coding agent working in your project can read it from `node_modules`
without network access, at the version you have installed.

## Where things are

All paths are under `node_modules/@nmnmcc/material/`.

| Path                                              | Content                                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `docs/index.md`                                   | The home page                                                                           |
| `docs/guides/*.md`                                | These guides: setup, theming, tokens, motion, shapes, accessibility, patterns, testing  |
| `docs/components/<slug>.md`                       | One page per component: usage, variants, behaviour, keys, best practices                |
| `docs/extended/<slug>.md`                         | Extended components (`@nmnmcc/material/extended/*`, with `extended/styles.css`)         |
| `docs/examples/<slug>/<name>.ts`                  | The live examples the pages embed, each a complete component                            |
| `docs/api/modules/<Module>.ts.md`                 | The API reference of the foundation modules (`Theme`, `Color`, `Motion`, ...)           |
| `docs/api/modules/components/<Name>/<Name>.ts.md` | The API reference of each component module                                              |
| `docs/api/modules/extended/**`                    | The API reference of `@nmnmcc/material/extended` (charts and `DataTable`)               |
| `src/components/<Name>/<Name>.ts`                 | The source, whose header comment gives anatomy, behaviour, accessibility and deviations |
| `src/extended/`                                   | Extended component sources and styles (`src/extended/styles/`)                          |
| `dist/**/*.d.ts`                                  | The types, with the same documentation                                                  |
| `spec/`                                           | The pinned pages and tokens of m3.material.io, plus `spec/extended/`                    |
| `dist/docs/`                                      | This site, built                                                                        |

In the Markdown, `::Example{id="<slug>/<name>"}` stands for the example at
`docs/examples/<slug>/<name>.ts`, and `:Kbd[Enter]` for a key.

## How to read them

For a task with a component, an agent does best reading, in order:

1. the component page, `docs/components/<slug>.md`, and its examples;
2. the API reference of its module for the exact options and events;
3. the guide on [Effect UI patterns](./effect-ui-patterns.md), for who owns the
   state and how events come back;
4. the pinned spec page, `spec/<route>/`, only when the question is about the
   design itself.

The modules' header comments repeat the essentials, so an agent that opens
`src/components/Button/Button.ts` from an import finds the anatomy, behaviour
and accessibility there too.

Effect UI itself documents its patterns for agents in the `effect` package:
`node_modules/effect/ai-docs/src/90_ui/` (components, composition, state,
testing and the headless kit).

## Browsing the site offline

The built site is in the package. Serve it with Vite from your project:

```sh
npx vite preview --outDir node_modules/@nmnmcc/material/dist/docs
```

## A note for your agent instructions

Point your agent at the docs from your `AGENTS.md` or `CLAUDE.md`:

```md
UI components come from @nmnmcc/material (Material 3 Expressive for effect/ui).
Before using one, read node_modules/@nmnmcc/material/docs/components/<slug>.md
and its examples in docs/examples/<slug>/; the API reference is in
docs/api/modules/. Guides, including theming and testing, are in docs/guides/.
Style with the system tokens (var(--md-sys-color-*), Typography.className),
never hard-coded colors.
```
