/**
 * https://m3.material.io as data. The site is a single-page app over static
 * JSON: its route table and the content version it serves are constants of its
 * main script, and every page, token table and picture is a plain download.
 */
import { Context, Effect, Layer, Schedule, Schema } from "effect"
import { FetchHttpClient, HttpClient } from "effect/http"
import { Spec } from "./Spec.ts"

/** One page of the site, as far as it is read. */
export const Page = Schema.Struct({
  title: Schema.String,
  sections: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      position: Schema.Finite,
      isVisible: Schema.Boolean,
      contentBlocks: Schema.Array(
        Schema.Struct({
          isHidden: Schema.Boolean,
          title: Schema.NullishOr(Schema.String),
          contentChunks: Schema.Array(
            Schema.Struct({
              htmlValue: Schema.NullishOr(Schema.String),
              footer: Schema.NullishOr(Schema.String),
              altText: Schema.NullishOr(Schema.String),
              imageUrl: Schema.NullishOr(Schema.String),
              videoUrl: Schema.NullishOr(Schema.String),
              resourceName: Schema.NullishOr(Schema.String),
              libraryModuleType: Schema.NullishOr(Schema.String)
            })
          )
        })
      )
    })
  )
})
export type Page = typeof Page.Type

/** What the site's main script declares. */
export interface Index {
  /** The content version the site serves now. */
  readonly served: string
  /** Route (`components/buttons`) → page file. */
  readonly routes: ReadonlyMap<string, string>
  /** Content path (`m3/pages/<name>`) → route; the site links pages by the former. */
  readonly pages: ReadonlyMap<string, string>
}

/** A download failed, or the site no longer has the shape these scripts read. */
export class SiteError extends Schema.TaggedError<SiteError, { readonly brand: unique symbol }>()("SiteError", {
  message: Schema.String
}) {}

const decodeJson = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))
const decodePage = Schema.decodeUnknownEffect(Page)

/** Downloads from the site named in `spec/version.json`. */
export class Site extends Context.Service<
  Site,
  {
    readonly origin: string
    readonly bytes: (url: string) => Effect.Effect<Uint8Array, SiteError>
    readonly index: Effect.Effect<Index, SiteError>
    /** A page at a content version; `json` is the whole document, `page` the part that is read. */
    readonly page: (
      content: string,
      file: string
    ) => Effect.Effect<{ readonly json: unknown; readonly page: Page }, SiteError | Schema.SchemaError>
    /** A raw token table at a content version. */
    readonly table: (content: string, file: string) => Effect.Effect<Uint8Array, SiteError>
  }
>()("m3/Site") {
  static readonly layerNoDeps = Layer.effect(
    Site,
    Effect.gen(function* () {
      const { site: origin } = yield* (yield* Spec).version
      const client = (yield* HttpClient.HttpClient).pipe(
        HttpClient.filterStatusOk,
        HttpClient.timeout("90 seconds"),
        HttpClient.retryTransient({ schedule: Schedule.exponential("3 seconds"), times: 3 })
      )

      const bytes = (url: string) =>
        client.get(url).pipe(
          Effect.flatMap((response) => response.arrayBuffer),
          Effect.map((buffer) => new Uint8Array(buffer)),
          Effect.mapError((error) => new SiteError({ message: `${url}: ${error.message}` }))
        )
      const text = (url: string) => Effect.map(bytes(url), (body) => new TextDecoder().decode(body))

      const index = Effect.gen(function* () {
        const shell = yield* text(`${origin}/components`)
        const main = shell.match(/\/static\/angular\/main\.[0-9a-f]+\.js/)?.[0]
        if (!main) return yield* new SiteError({ message: `${origin}/components no longer names its main script` })
        const script = yield* text(origin + main)
        const served = script.match(/carbonVersion:"([^"]+)"/)?.[1]
        if (!served) return yield* new SiteError({ message: `${main} no longer declares its content version` })
        const routes = new Map(
          Array.from(
            script.matchAll(/\{"slug":"([^"]+)","exportedCarbonFileId":"([^"]+\.json)"/g),
            ([, route = "", file = ""]) => [route, file]
          )
        )
        const pages = new Map(
          Array.from(
            script.matchAll(/\{"slug":"([^"]+)","exportedCarbonFileId":"[^"]+","carbonPath":"([^"]+)"/g),
            ([, route = "", path = ""]) => [path, route]
          )
        )
        return { served, routes, pages }
      })

      return Site.of({
        origin,
        bytes,
        index,
        page: Effect.fnUntraced(function* (content, file) {
          const json = yield* Effect.flatMap(text(`${origin}/_dsm/content/m3/${content}/${file}`), decodeJson)
          return { json, page: yield* decodePage(json) }
        }),
        table: (content, file) => bytes(`${origin}/_dsm/data/dsdb-m3/${content}/${file}`)
      })
    })
  )

  static readonly layer = this.layerNoDeps.pipe(Layer.provide(FetchHttpClient.layer))
}
