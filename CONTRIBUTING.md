# Material 3 Expressive for Effect UI

Exact implementation of [Material Design 3 (Expressive)](https://m3.material.io) for the web with `effect/ui`.

## Principles

1. **Single authority.** `https://m3.material.io`, pinned in `packages/material/spec/`, is the only source of truth. Every dimension, color, shape, state, motion, and interaction matches it with no approximations and no third-party kits. When the site is silent, follow material-web or Compose Material 3 and state so.
2. **No web exceptions.** The web is a full Material platform, never a reduced one. Guidance the site writes for Android, for Compose, or for some devices (height breakpoints, foldable postures, the back gesture, drag handles, keyboard shortcuts, anything "rare") is built for the web with the platform API that does the same thing (media queries, Viewport Segments and Device Posture, History and `CloseWatcher`, Pointer Events), with a fallback down to Tier B. Nothing is left out or simplified because the web usually does it differently, because the browser's default behaves differently, or because it is a lot of work. For now, gaps that only a change to `effect/ui/kit` would close are left exactly as they are. **Deviations** cover only what the site leaves out or contradicts, and they name what is followed instead. When no engine offers the needed API at all, the module states that fact and still does the closest thing exactly. No doc lists what is "not covered". `test/Fidelity.test.ts` checks these rules. Find such a gap anywhere, and fix it or report it; don't work around it.
3. **Generated artifacts are read-only.** Never hand-edit `packages/material/src/styles/tokens.css`, `src/internal/baseline.ts`, or `docs/api/`. Regenerate with `pnpm m3 generate` or `pnpm --filter @nmnmcc/material docgen`. Keep `specVersion` in `src/index.ts` equal to `spec/version.json`.
4. **Effect is the language.** State is `Schema` data. Behavior is pure `init` / `update` / `view`. Effects are Commands, Subscriptions, and Mounts (visual effects and measurement only). No DOM access outside Mounts; no throwing; `Effect.fnUntraced` in library code, `Effect.gen` inline.
5. **Simplest pattern that fits.** Prefer in order:
   1. Stateless view function returning the builder (`(h, options) => builder`).
   2. `Html.component` with slots (component owns markup).
   3. Headless `Html.component` with `parts` wrapping `effect/ui/kit` (caller owns markup).
   4. Internal Model only for state the component truly owns; caller-controlled values are props with `Requested*`/`Toggled*` events.
6. **Semantics and tokens over ad-hoc code.** Reuse `effect/ui/kit` for ARIA, keyboard handling, and focus (see `node_modules/.pnpm/effect@4.2.1/node_modules/effect/ai-docs/src/90_ui/` and `dist/ui/kit/*.d.ts`). Drive styles from ARIA and `data-*` attributes, not dynamic classes. Use system tokens only—never hard-code colors.
7. **Progressive fidelity within the floor.** Tier A (last 2 majors) gets full fidelity; Tier B (Chrome/Edge 123, Firefox 128, Safari 17.5; see `.browserslistrc`) must work with graceful degradation: only a visual flourish may degrade, never a spec behaviour. Newer platform features require fallbacks that keep the behaviour.
8. **Comments explain what code cannot.** Purpose, contract, anatomy, and _why_—no history, no restating code.
9. **Proof over claims.** Behavior, geometry, appearance, and motion are verified automatically and visually. Fix findings; never disable lint rules.

## Setup & Commands

The environment is defined by [devenv](https://devenv.sh) (`devenv.nix`, pinned by `devenv.lock`): Node.js 26, pnpm 12.9.0, Playwright's browsers (from nixpkgs, so the npm `playwright` must be the same version: devenv refuses a mismatch) and the commands below. CI enters the same shell, so a command that passes here passes there.

```sh
devenv shell   # or direnv: .envrc enters it on cd; installs packages on entry
devenv test    # the full gate, exactly as CI runs it
```

Inside the shell:

| Command                                   | Purpose                                                            |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `check`                                   | Same as `pnpm check`                                               |
| `conformance [chromium\|firefox\|webkit]` | Generate the API docs and run the Playwright specs in that browser |
| `docs-site`                               | Build the GitHub Pages site into `packages/material/dist/docs`     |

| Command                        | Purpose                                                 |
| ------------------------------ | ------------------------------------------------------- |
| `pnpm dev`                     | Generate API docs and start the docs dev server         |
| `pnpm format` / `format:check` | Format / verify formatting (Oxfmt)                      |
| `pnpm lint`                    | Type-aware Effect TSGO lint (Oxlint)                    |
| `pnpm lint:compat`             | CSS Baseline check (Stylelint)                          |
| `pnpm typecheck`               | Type-check library and docs (`tsc`)                     |
| `pnpm test`                    | Unit, Story, and Scene tests (Vitest)                   |
| `pnpm build`                   | Bundle (`tsdown`), docs build, `publint`, `attw`        |
| `pnpm check`                   | Full gate: format, lint, compat, typecheck, test, build |
| `pnpm conformance`             | Playwright specs (Chromium; `:firefox`, `:webkit`)      |
| `pnpm m3 --help`               | Spec CLI (`fetch`, `tokens`, `generate`)                |

## Layout

- `packages/material/src/components/<Component>/` — `<Component>.ts` + `<component>.css` (also wired in `src/index.ts` and `src/styles/index.css`).
  Modules only that component uses go in its own `internal/`; `src/internal/` holds those two or more share (e.g. `textFieldFrame.ts`), and `src/extended/` follows the same rule.
- `packages/material/src/*.ts` — foundations (need entries in `packages/material/package.json` `exports`).
- `packages/material/spec/` — pinned spec pages, diagrams (`img/`), and official tokens (`tokens/*.json`).
- `packages/material/docs/` — Markdown docs, live `examples/`, measured `demos/`, generated `api/`, and `site/`.
- `packages/material/test/` — Scene/Story tests and `conformance/` Playwright specs.

Upgrading the pinned spec is deliberate: `pnpm m3 fetch --latest`, review diff, update library, `pnpm m3 generate`, bump `specVersion`.

## Conventions

- **Data & messages**: `Schema.Literals` + matching type for option enums; `UiSchema.TaggedEnum` for messages. Messages are past-tense facts (`ClickedClose`); events notify parents (`RequestedClose`); no `Noop`.
- **Styling**: `md-<component>`, `__<part>`, `--<modifier>`, private `--_<name>`. Typescale via `Typography.className(role)`. Interactive surfaces use `md-interactive`, first child `Ripple(h)` (`--md-ripple-color`), and `TouchTarget(h)` if smaller than 48×48. Focus ring comes from `md-interactive:focus-visible` or `md-focus-ring-within` (`--md-focus-ring-offset` when inset). Icons use `Icon(h, "name", { filled })`.
- **Motion**: `var(--md-motion-<speed>-<role>)` only—spatial springs for size/position/shape/stroke width, effects springs for color/opacity/elevation (`test/Motion.test.ts` enforces it; any other timing needs a sourced entry there). Movement that must not overshoot keeps the reference's spring on a registered 0..1 progress read through `clamp()`, as Compose's `coerceIn`. Reduced motion zeroes spatial springs globally; a listed non-spring movement must stop itself (a private variable reset on the component root survives any selector specificity). Respect `forced-colors`.
- **Docs & JSDoc**: every export has a one-sentence description, `@category` (`components`, `schemas`, `models`, `events`, `mounts`, `utils`, `tokens`), and `@since 0.1.0`. Module headers state purpose, `@see`, Anatomy, Behaviour, Accessibility, Deviations (if any), and a complete `@example` (type-checked and run by `docgen`). Stylesheets start with spec URL, Parts, and State, using `/* ---------- Name ---------- */` dividers. Tests state what is checked and the spec URL for measured values.
- **Web guidance**: verify platform APIs with `npx -y modern-web-guidance@latest search "<need>" --telemetry=false` and `retrieve <id> --telemetry=false`; the support floor wins on conflicts.

## Verification & CI

Every module ships with:

1. Scene/Story tests (`packages/material/test/<Module>.*.test.ts`; use `acknowledgeRipples(scene, n)`).
2. Demo page (`packages/material/docs/demos/<Family>.ts`) with `data-demo="..."` markers.
3. Conformance spec (`packages/material/test/conformance/<Module>.conformance.test.ts`).
4. Visual check (`node packages/material/test/conformance/shot.ts <route> <out.png> [light|dark] [selector]`) — light and dark, zero console errors.
5. Motion check (`node packages/material/test/conformance/film.ts <route> <out.png> --act click:<selector> --clip <selector>`) — entrances, exits, and small parts at 20× slow-motion.

Run `devenv test` before opening a PR. CI (`.github/workflows/ci.yml`) runs `devenv test` and `conformance` for `chromium`, `firefox` and `webkit` in the devenv shell (`.github/actions/devenv`), caching the Nix store (browsers included) and the pnpm store; Pages and Release build in the same shell.

## Releases

Releases follow [Changesets](https://changesets.dev), as in Effect:

1. A change that users can notice comes with a changeset: `pnpm changeset`, pick patch, minor or major, and write the entry as it should read in `packages/material/CHANGELOG.md`. Commit the file it writes in `.changeset/` with the change.
2. On `main`, the Release workflow (`.github/workflows/release.yml`) keeps a "Version Packages" pull request open that bumps the version and writes the changelog from the pending changesets.
3. Merging that pull request runs `devenv test`, packs the package with pnpm and publishes it to npm by trusted publishing (with provenance, from the `npm` environment), then tags it and creates the GitHub release.

Never publish by hand or push version tags.

## Parallel Work

When working alongside others, edit only files you own. Leave shared wiring files (`src/index.ts`, `styles/index.css`, `foundation.css`, `tokens.css`, `Button.ts`, `Ripple.ts`, `Icon.ts`, `Theme.ts`, `Testing.ts`, `docs/site/`, `catalog.ts`, `registry.ts`, `DemoPage.ts`, `conformance/Gallery.ts`, `shot.ts`) alone—report needed changes instead. Do not commit.
