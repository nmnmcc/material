# Extended specs

Material 3 has no page for these components. Each folder here is written for
this library in the shape of an m3.material.io component (Overview, Specs,
Guidelines, Accessibility) and is the single source of truth for its
`@nmnmcc/material/extended/*` modules: the code, the tests and the docs
follow it, as the rest of the library follows the pinned site.

- Built only from Material 3 foundations: color roles, type scale, shape,
  elevation, state layers and motion springs, cited by token.
- Where a decision has no Material answer, it names its source (Chart.js for
  behaviour, established data-visualization practice for marks and color,
  the WAI-ARIA Authoring Practices for tables and trees, Google's Material 3
  sample Jetchat for chat).
- `tokens/md.comp.<component>.json` records each token's reference and values
  (light, dark and contrast levels, plus numeric dp/opacity measurements) in
  the shape of `spec/tokens/`.

`pnpm m3 fetch` never writes here.
