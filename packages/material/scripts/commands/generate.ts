/**
 * `m3 generate`: writes the sources derived from the pinned spec,
 * `src/internal/baseline.ts` (the baseline color scheme) and
 * `src/styles/tokens.css` (every system token).
 */
import { Console, Effect, FileSystem, Path } from "effect"
import { Command } from "effect/cli"
import * as Baseline from "../Baseline.ts"
import { Spec } from "../Spec.ts"
import * as TokensCss from "../TokensCss.ts"

const generateSources = Effect.fnUntraced(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const spec = yield* Spec
  const { content } = yield* spec.version
  const baseline = yield* Baseline.fromTokens(yield* spec.tokenSet("md.sys.color"))
  const files = [
    [path.join(spec.root, "src", "internal", "baseline.ts"), Baseline.source(baseline, content)],
    [path.join(spec.root, "src", "styles", "tokens.css"), TokensCss.source(baseline)]
  ] as const
  for (const [file, source] of files) {
    yield* fs.writeFileString(file, source)
    yield* Console.log(`wrote ${path.relative(spec.root, file)}`)
  }
})

/** The `generate` command. */
export const generate = Command.make("generate", {}, generateSources).pipe(
  Command.withDescription("Write src/internal/baseline.ts and src/styles/tokens.css from the pinned spec")
)
