/**
 * `m3 strings [--latest]`: downloads the official translations of the date
 * pickers' words into `spec/strings/date-pickers.json`.
 *
 * The words are read from the Android resources of Compose Material 3 and
 * Material Components for Android at the commits the file pins. `--latest`
 * moves the pins to the head of each source's branch: review the diff, then
 * run `m3 generate`.
 */
import { Console, Effect, Option, Schema } from "effect"
import { Command, Flag } from "effect/cli"
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http"
import { Spec } from "../Spec.ts"
import {
  defaultSources,
  localesOf,
  parseResources,
  qualifiers,
  resourceFiles,
  type Source,
  type SourceName,
  tagOf
} from "../Strings.ts"

/** A source's head could not be resolved, or a resource could not be read. */
export class StringsUnavailable extends Schema.TaggedError<StringsUnavailable, { readonly brand: unique symbol }>()(
  "StringsUnavailable",
  {
    message: Schema.String
  }
) {}

const unavailable = (url: string) => (error: { readonly message: string }) =>
  new StringsUnavailable({ message: `${url}: ${error.message}` })

const fetchStrings = Effect.fnUntraced(function* ({ latest }: { readonly latest: boolean }) {
  const spec = yield* Spec
  const client = yield* HttpClient.HttpClient
  const pinned = Option.match(yield* Effect.option(spec.strings), {
    onNone: () => defaultSources,
    onSome: (strings) => ({ ...defaultSources, ...strings.sources })
  })

  /** A file's text, or none where the source has no such file. */
  const text = (
    url: string,
    headers: Record<string, string> = {}
  ): Effect.Effect<Option.Option<string>, StringsUnavailable> =>
    client.execute(HttpClientRequest.get(url).pipe(HttpClientRequest.setHeaders(headers))).pipe(
      Effect.mapError(unavailable(url)),
      Effect.flatMap((response) =>
        response.status === 404
          ? Effect.succeedNone
          : response.status === 200
            ? response.text.pipe(Effect.asSome, Effect.mapError(unavailable(url)))
            : Effect.fail(new StringsUnavailable({ message: `${url}: HTTP ${response.status}` }))
      )
    )

  const head = Effect.fnUntraced(function* (source: Source) {
    const url = `https://api.github.com/repos/${source.repository}/commits/${source.branch}`
    const commit = yield* text(url, { accept: "application/vnd.github.sha" })
    if (Option.isNone(commit)) return yield* new StringsUnavailable({ message: `${url}: not found` })
    return { ...source, commit: commit.value.trim() }
  })

  const sources: Record<SourceName, Source> = latest
    ? { compose: yield* head(pinned.compose), mdc: yield* head(pinned.mdc) }
    : { compose: pinned.compose, mdc: pinned.mdc }

  // The English resources, under "", tell untranslated strings apart.
  const read = (name: SourceName) =>
    Effect.forEach(
      ["", ...qualifiers],
      (qualifier) =>
        Effect.forEach(resourceFiles[name], (directory) =>
          text(
            `https://raw.githubusercontent.com/${sources[name].repository}/${sources[name].commit}/${directory}/values${qualifier === "" ? "" : `-${qualifier}`}/strings.xml`
          )
        ).pipe(
          Effect.map((files) => {
            const found = files.flatMap((file) => (Option.isSome(file) ? [file.value] : []))
            return found.length === 0
              ? []
              : [
                  [
                    qualifier === "" ? "" : tagOf(qualifier),
                    new Map(found.flatMap((file) => Array.from(parseResources(file))))
                  ] as const
                ]
          })
        ),
      { concurrency: 8 }
    ).pipe(Effect.map((entries) => new Map(entries.flat())))

  const resources = { compose: yield* read("compose"), mdc: yield* read("mdc") }
  const locales = localesOf(resources)
  yield* spec.writeStrings({ sources, locales })
  yield* Console.log(
    `wrote spec/strings/date-pickers.json: ${Object.keys(locales).length} locales, compose ${sources.compose.commit.slice(0, 10)}, mdc ${sources.mdc.commit.slice(0, 10)}`
  )
})

/** The `strings` command. */
export const strings = Command.make(
  "strings",
  {
    latest: Flag.Boolean("latest").pipe(
      Flag.withDescription("Move the pins to the head of each source's branch"),
      Flag.withDefault(false)
    )
  },
  fetchStrings
).pipe(
  Command.withDescription("Download the official translations of the date pickers' words"),
  Command.provide(FetchHttpClient.layer)
)
