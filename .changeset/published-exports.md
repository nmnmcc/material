---
"@nmnmcc/material": patch
---

The package's `exports` point at the built JavaScript and type declarations in `dist/`. In 0.1.0 they pointed at the TypeScript sources in `src/`, which only bundlers that compile dependencies could load.
