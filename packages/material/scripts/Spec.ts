/**
 * The pinned copy of https://m3.material.io in `spec/`: its version, and the
 * token sets in their committed, compact form.
 */
import { Context, Effect, FileSystem, Layer, Path, type PlatformError, Schema } from "effect"
import { Strings } from "./Strings.ts"

/** `spec/version.json`: the site and the content version the library follows. */
export const Version = Schema.Struct({ site: Schema.String, content: Schema.String })
export type Version = typeof Version.Type

/** One token: the system token it refers to, its value, and the modes whose value differs. */
export const Token = Schema.StructWithRest(Schema.Struct({ reference: Schema.optionalKey(Schema.String) }), [
  Schema.Record(Schema.String, Schema.Json)
])
export type Token = typeof Token.Type

/** `spec/tokens/<set>.json`. */
export const TokenSet = Schema.Struct({ name: Schema.String, tokens: Schema.Record(Schema.String, Token) })
export type TokenSet = typeof TokenSet.Type

/** Reading or decoding the pinned copy failed. */
export type SpecError = PlatformError.PlatformError | Schema.SchemaError

/** A token set the pinned spec does not have. */
export class UnknownTokenSet extends Schema.TaggedError<UnknownTokenSet, { readonly brand: unique symbol }>()(
  "UnknownTokenSet",
  {
    message: Schema.String
  }
) {}

const decodeVersion = Schema.decodeEffect(Schema.fromJsonString(Version))
const decodeTokenSet = Schema.decodeEffect(Schema.fromJsonString(TokenSet))
const decodeStrings = Schema.decodeEffect(Schema.fromJsonString(Strings))

/** Reads and writes the pinned spec of the package these scripts belong to. */
export class Spec extends Context.Service<
  Spec,
  {
    /** The package root, `packages/material`. */
    readonly root: string
    /** `spec/`, committed and published. */
    readonly directory: string
    /** Raw downloads of the site, kept out of version control. */
    readonly cache: string
    readonly version: Effect.Effect<Version, SpecError>
    readonly writeVersion: (version: Version) => Effect.Effect<void, SpecError>
    /** Every committed token set by name, sorted. */
    readonly tokenSets: Effect.Effect<ReadonlyMap<string, TokenSet>, SpecError>
    readonly tokenSet: (name: string) => Effect.Effect<TokenSet, SpecError | UnknownTokenSet>
    readonly writeTokenSet: (name: string, set: TokenSet) => Effect.Effect<void, SpecError>
    /** `spec/strings/date-pickers.json`: the official translations of the date pickers' words. */
    readonly strings: Effect.Effect<Strings, SpecError>
    readonly writeStrings: (strings: Strings) => Effect.Effect<void, SpecError>
  }
>()("m3/Spec") {
  static readonly layer = Layer.effect(
    Spec,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const root = path.join(import.meta.dirname, "..")
      const directory = path.join(root, "spec")
      const tokens = path.join(directory, "tokens")
      const versionFile = path.join(directory, "version.json")
      const stringsFile = path.join(directory, "strings", "date-pickers.json")

      const readTokenSet = (file: string) =>
        fs.readFileString(path.join(tokens, file)).pipe(Effect.flatMap(decodeTokenSet))

      const tokenSet = Effect.fnUntraced(function* (name: string) {
        const file = `${name}.json`
        if (!(yield* fs.exists(path.join(tokens, file)))) {
          return yield* new UnknownTokenSet({ message: `no token set ${name}` })
        }
        return yield* readTokenSet(file)
      })

      return Spec.of({
        root,
        directory,
        cache: path.join(root, ".cache", "m3"),
        version: fs.readFileString(versionFile).pipe(Effect.flatMap(decodeVersion)),
        writeVersion: (version) => fs.writeFileString(versionFile, `${JSON.stringify(version, null, 2)}\n`),
        tokenSets: fs.readDirectory(tokens).pipe(
          Effect.map((files) => files.filter((file) => file.endsWith(".json")).toSorted()),
          Effect.flatMap((files) =>
            Effect.forEach(files, (file) =>
              Effect.map(readTokenSet(file), (set) => [file.slice(0, -".json".length), set] as const)
            )
          ),
          Effect.map((entries) => new Map(entries))
        ),
        tokenSet,
        writeTokenSet: (name, set) =>
          fs.writeFileString(path.join(tokens, `${name}.json`), `${JSON.stringify(set, null, 1)}\n`),
        strings: fs.readFileString(stringsFile).pipe(Effect.flatMap(decodeStrings)),
        writeStrings: (strings) =>
          fs
            .makeDirectory(path.dirname(stringsFile), { recursive: true })
            .pipe(Effect.andThen(fs.writeFileString(stringsFile, `${JSON.stringify(strings, null, 1)}\n`)))
      })
    })
  )
}
