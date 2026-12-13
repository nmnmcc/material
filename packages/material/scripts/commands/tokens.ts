/**
 * `m3 tokens [set] [filter]`: prints the official tokens of the pinned spec.
 *
 * Without a set, lists every set. With one, prints a line per token: its
 * name, the system token it refers to, its value, and the values that differ
 * in dark and contrast modes.
 */
import { Console, Effect, Option } from "effect"
import { Argument, Command } from "effect/cli"
import { Spec } from "../Spec.ts"

const print = Effect.fnUntraced(function* ({
  set: wanted,
  filter
}: {
  readonly set: Option.Option<string>
  readonly filter: Option.Option<RegExp>
}) {
  const spec = yield* Spec
  if (Option.isNone(wanted)) {
    for (const [name, set] of yield* spec.tokenSets) yield* Console.log(`${name}  ${set.name}`)
    return
  }
  const set = yield* spec.tokenSet(wanted.value)
  for (const [token, { reference = "", value, ...modes }] of Object.entries(set.tokens)) {
    if (Option.isSome(filter) && !filter.value.test(token)) continue
    const others = Object.entries(modes).map(([mode, other]) => `${mode}=${JSON.stringify(other)}`)
    yield* Console.log([token, reference, JSON.stringify(value), ...others].filter((part) => part !== "").join("  "))
  }
})

/** The `tokens` command. */
export const tokens = Command.make(
  "tokens",
  {
    set: Argument.String("set").pipe(
      Argument.withDescription("A token set, such as md.comp.button.filled; default: list the sets"),
      Argument.optional
    ),
    filter: Argument.String("filter").pipe(
      Argument.mapTryCatch(
        (source) => new RegExp(source),
        (error) => `not a regular expression: ${String(error)}`
      ),
      Argument.withDescription("Only the tokens whose name matches this regular expression"),
      Argument.optional
    )
  },
  print
).pipe(
  Command.withDescription("Print the official tokens of the pinned spec"),
  Command.withExamples([
    { command: "m3 tokens", description: "List every token set" },
    { command: "m3 tokens md.comp.button.filled hovered", description: "The filled button's hover tokens" }
  ])
)
