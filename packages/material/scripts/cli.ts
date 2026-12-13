/**
 * `m3`: the maintenance commands of the library, over its pinned copy of
 * https://m3.material.io (`spec/`).
 *
 * Run with `node scripts/cli.ts <command>`, or `pnpm m3 <command>` from the
 * workspace root; `--help` lists the commands and their options.
 */
import { NodeRuntime, NodeServices } from "@effect/platform-node"
import { Effect, Layer } from "effect"
import { Command } from "effect/cli"
import packageJson from "../package.json" with { type: "json" }
import { fetch } from "./commands/fetch.ts"
import { generate } from "./commands/generate.ts"
import { strings } from "./commands/strings.ts"
import { tokens } from "./commands/tokens.ts"
import { Spec } from "./Spec.ts"

const m3 = Command.make("m3").pipe(
  Command.withDescription("Follow the pinned version of m3.material.io"),
  Command.withSubcommands([fetch, tokens, strings, generate])
)

const services = Layer.provideMerge(Spec.layer, NodeServices.layer)

m3.pipe(Command.run({ version: packageJson.version }), Effect.provide(services), NodeRuntime.runMain)
