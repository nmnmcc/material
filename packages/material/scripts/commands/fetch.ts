/**
 * `m3 fetch [--latest] [route ...]`: downloads the pinned version of
 * https://m3.material.io into `spec/`.
 *
 * A route is a component slug (`buttons`) or a path (`styles/color/roles`);
 * without one, every component, style and foundation page is fetched.
 * `--latest` moves the pin to what the site serves now: run it for every
 * route, then review the diff and bring the library up to it.
 *
 * Kept: `version.json`, `<route>/<tab>.md`, `tokens/<set>.json` and the
 * specs-tab diagrams, which hold the measurements. Other pictures are linked.
 */
import { Cache, Console, Effect, FileSystem, Option, Path, Ref, Schema } from "effect"
import { Argument, Command, Flag } from "effect/cli"
import { converter } from "../Markdown.ts"
import { type Index, Site } from "../Site.ts"
import { Spec } from "../Spec.ts"
import { compact, RawTable } from "../TokenTable.ts"

/** Some pages, pictures or token tables could not be fetched. */
export class FetchIncomplete extends Schema.TaggedError<FetchIncomplete, { readonly brand: unique symbol }>()(
  "FetchIncomplete",
  {
    message: Schema.String
  }
) {}

/** A route the site's route table does not have. */
export class UnknownRoute extends Schema.TaggedError<UnknownRoute, { readonly brand: unique symbol }>()(
  "UnknownRoute",
  {
    message: Schema.String
  }
) {}

const decodeTable = Schema.decodeEffect(Schema.fromJsonString(RawTable))

const tabs = ["overview", "specs", "guidelines", "accessibility", "page"] as const

// Every component the site documents has a token table, named by this resource.
const tableResource = /designSystems\/20543ce18892f7d9\/components\/[0-9a-z]+/g

const pictureType = (bytes: Uint8Array) =>
  bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 ? "gif" : bytes[0] === 0xff ? "jpg" : "png"

const fetchSpec = Effect.fnUntraced(function* ({
  latest,
  routes: names,
  concurrency
}: {
  readonly latest: boolean
  readonly routes: ReadonlyArray<string>
  readonly concurrency: number
}) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const spec = yield* Spec
  const site = yield* Site

  const pinned = yield* spec.version
  const index: Index = yield* site.index
  const content = latest ? index.served : pinned.content
  if (index.served !== pinned.content && !latest) {
    yield* Console.log(`the site now serves ${index.served}; reading the pinned ${content}`)
  }
  const wanted = names.map((name) => (name.includes("/") ? name : `components/${name}`))
  const selected =
    wanted.length > 0
      ? wanted
      : Array.from(index.routes.keys()).filter((route) => /^(components|styles|foundations)\b/.test(route))

  const absolute = (href: string) => {
    if (!href.startsWith("/")) return href
    const [, page = href, tab = ""] = href.match(/^\/(m3\/pages\/[^/?#]+)(.*)$/) ?? []
    const route = index.pages.get(page)
    return route ? `${site.origin}/${route}${tab}` : `${site.origin}${href}`
  }
  const markdown = converter(absolute)

  const failures = yield* Ref.make<ReadonlyArray<string>>([])
  const fail = (what: string) => Ref.update(failures, (all) => [...all, what])

  // One raw table per component: downloaded once into the cache, converted to
  // the committed sets; the names of those sets, or none if it failed.
  const cache = path.join(spec.cache, content)
  const tables = yield* Cache.make({
    capacity: Number.MAX_SAFE_INTEGER,
    lookup: (file: string) =>
      Effect.gen(function* () {
        const target = path.join(cache, file)
        if (!(yield* fs.exists(target))) yield* fs.writeFile(target, yield* site.table(content, file))
        const sets = compact(yield* Effect.flatMap(fs.readFileString(target), decodeTable))
        for (const [name, set] of Object.entries(sets)) yield* spec.writeTokenSet(name, set)
        return Object.keys(sets)
      }).pipe(
        Effect.catch((error) =>
          Effect.as(Effect.andThen(Console.log("tokens", file, "FAILED", error.message), fail(file)), [])
        )
      )
  })
  const table = (type: string, resource: string) => Cache.get(tables, `${type}.${resource.split("/").at(-1)}.json`)

  const fetchRoute = Effect.fnUntraced(function* (route: string) {
    const file = index.routes.get(route)
    if (!file) return yield* new UnknownRoute({ message: "not a page of the site" })
    const { json, page } = yield* site.page(content, file)
    const directory = path.join(spec.directory, route.replace(/^components\//, ""))
    // Only this page's own files: a directory also holds the pages beneath it.
    yield* fs.remove(path.join(directory, "img"), { recursive: true, force: true })
    for (const tab of tabs) yield* fs.remove(path.join(directory, `${tab}.md`), { force: true })
    yield* fs.makeDirectory(directory, { recursive: true })

    // A component named anywhere in a page has a token table, shown or not.
    for (const [resource] of JSON.stringify(json).matchAll(tableResource)) yield* table("TOKEN_TABLE", resource)

    const tabbed = page.sections.some((section) => section.name === "Specs")
    const files = new Map<string, Array<string>>()
    const sections = page.sections.filter((s) => s.isVisible).toSorted((a, b) => a.position - b.position)
    for (const section of sections) {
      const tab = tabbed ? section.name.toLowerCase().replaceAll(/\W+/g, "-") : "page"
      const lines = files.get(tab) ?? [`# ${page.title}: ${section.name}`]
      files.set(tab, lines)
      let count = 0
      for (const block of section.contentBlocks.filter((b) => !b.isHidden)) {
        if (block.title) lines.push(`## ${block.title}`)
        for (const chunk of block.contentChunks) {
          const alt = chunk.altText ?? ""
          if (chunk.htmlValue) lines.push(markdown(chunk.htmlValue))
          if (chunk.imageUrl && tab !== "specs") lines.push(`![${alt}](${chunk.imageUrl})`)
          else if (chunk.imageUrl) {
            const bytes = yield* Effect.option(site.bytes(chunk.imageUrl))
            if (Option.isSome(bytes)) {
              const picture = `img/${tab}-${String(count++).padStart(2, "0")}.${pictureType(bytes.value)}`
              yield* fs.makeDirectory(path.join(directory, "img"), { recursive: true })
              yield* fs.writeFile(path.join(directory, picture), bytes.value)
              lines.push(`![${alt}](${picture})`)
            } else yield* fail(chunk.imageUrl)
          }
          if (chunk.videoUrl) lines.push(`[video: ${alt}](${chunk.videoUrl})`)
          if (chunk.resourceName && chunk.libraryModuleType && chunk.libraryModuleType !== "STATUS_TABLE") {
            const sets = yield* table(chunk.libraryModuleType, chunk.resourceName)
            if (sets.length > 0) lines.push(`[tokens: ${sets.join(", ")}]`)
          }
          if (chunk.footer) lines.push(markdown(chunk.footer))
        }
      }
    }
    for (const [tab, lines] of files) {
      yield* fs.writeFileString(path.join(directory, `${tab}.md`), `${lines.join("\n\n")}\n`)
    }
    yield* Console.log(route, Array.from(files.keys()).join(" "))
  })

  yield* fs.makeDirectory(cache, { recursive: true })
  yield* fs.makeDirectory(path.join(spec.directory, "tokens"), { recursive: true })
  yield* Effect.forEach(
    selected,
    (route) =>
      fetchRoute(route).pipe(
        Effect.catch((error) => Effect.andThen(Console.log(route, "FAILED", error.message), fail(route)))
      ),
    { concurrency, discard: true }
  )
  yield* spec.writeVersion({ site: site.origin, content })

  const failed = (yield* Ref.get(failures)).length
  yield* Console.log(`${selected.length} pages at version ${content}, ${failed} failures`)
  if (failed > 0) return yield* new FetchIncomplete({ message: `${failed} downloads failed` })
})

/** The `fetch` command. */
export const fetch = Command.make(
  "fetch",
  {
    latest: Flag.Boolean("latest").pipe(
      Flag.withDescription("Move the pin to the version the site serves now"),
      Flag.withDefault(false)
    ),
    concurrency: Flag.Int("concurrency").pipe(Flag.withDescription("Pages downloaded at once"), Flag.withDefault(4)),
    routes: Argument.String("route").pipe(
      Argument.withDescription("A component slug (buttons) or a path (styles/color/roles); default: every page"),
      Argument.variadic()
    )
  },
  fetchSpec
).pipe(
  Command.provide(Site.layer),
  Command.withDescription("Download the pinned version of m3.material.io into spec/"),
  Command.withExamples([
    { command: "m3 fetch buttons", description: "Refresh one component's pages and tokens" },
    { command: "m3 fetch --latest", description: "Move the pin to the version the site serves now" }
  ])
)
