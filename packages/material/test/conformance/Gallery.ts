/**
 * The gallery in a real browser, for conformance tests: a Vite server on a
 * free port and a Chromium page, both scoped to the test layer.
 *
 * Specs compare what the browser lays out and paints with the official
 * values (https://m3.material.io): boxes in CSS pixels, colors as `#rrggbb` or
 * `#rrggbbaa`.
 */
import { Config, Context, Effect, Layer, Schema } from "effect"
import { type Browser, chromium, firefox, type Page, webkit } from "playwright"
import { createServer } from "vite"

// Which engine to measure in: `GALLERY_BROWSER=firefox` or `webkit`.
const engines = { chromium, firefox, webkit }
export const engine = Config.schema(Schema.Literals(["chromium", "firefox", "webkit"]), "GALLERY_BROWSER").pipe(
  Config.withDefault("chromium"),
  Config.map((name) => engines[name])
)

/**
 * Waits until the page has loaded, its fonts are ready and the motion it
 * started on load has ended (the dev server applies styles after the first
 * render, so some parts transition into place). The page itself confirms it
 * has loaded, because Firefox now and then never reports the load event of a
 * page that has finished loading. It does not wait for the network to go
 * quiet: that alone holds every open for 500ms after the last request.
 * Endless animations, such as a loading indicator's, are not waited for.
 */
export const settle = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => document.readyState === "complete")
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await settleMotion(page, ":root")
}

/**
 * Waits until the motion of the first match of `selector` and its subtree has
 * ended. It waits two frames first, so a transition the last input started
 * has begun, and looks again after each wait, because a spring retargeted
 * mid-way cancels its animation and starts another: a cancelled animation
 * counts as ended, never as a failure. Endless animations are not waited for,
 * and a part that keeps starting new ones is given 5 seconds at most.
 */
export const settleMotion = (page: Page, selector: string): Promise<void> =>
  page
    .locator(selector)
    .first()
    .evaluate(async (root) => {
      const deadline = performance.now() + 5000
      while (performance.now() < deadline) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const running = root
          .getAnimations({ subtree: true })
          .filter(
            (animation) =>
              animation.playState === "running" && Number.isFinite(animation.effect?.getComputedTiming().endTime)
          )
        if (running.length === 0) return
        await Promise.race([
          Promise.all(running.map((animation) => animation.finished.catch(() => undefined))),
          new Promise((resolve) => setTimeout(resolve, deadline - performance.now()))
        ])
      }
    })

/** Opens `url`, or reloads the page when there is none, and waits as `settle` does. */
export const navigate = async (page: Page, url?: string): Promise<void> => {
  await (url === undefined ? page.reload({ waitUntil: "commit" }) : page.goto(url, { waitUntil: "commit" }))
  await settle(page)
}

export interface GalleryPage {
  readonly page: Page
  /** Opens the demo page `/demos/<route>` in light or dark mode and waits for fonts. */
  readonly open: (route: string, options?: { readonly colorScheme?: "light" | "dark" }) => Effect.Effect<void>
  /** The border box of the first element `selector` matches. */
  readonly box: (
    selector: string
  ) => Effect.Effect<{ readonly width: number; readonly height: number; readonly x: number; readonly y: number }>
  /** Computed style properties of the first element `selector` matches (pseudo optional). */
  readonly style: <const K extends string>(
    selector: string,
    properties: ReadonlyArray<K>,
    pseudo?: string
  ) => Effect.Effect<{ readonly [P in K]: string }>
}

export class Gallery extends Context.Service<Gallery, GalleryPage>()("gallery/conformance/Gallery") {
  static readonly layer = Layer.effect(
    Gallery,
    Effect.gen(function* () {
      const server = yield* Effect.acquireRelease(
        Effect.promise(async () => {
          const created = await createServer({
            root: new URL("../../docs/", import.meta.url).pathname,
            configFile: new URL("../../docs/vite.config.ts", import.meta.url).pathname,
            logLevel: "error",
            server: { port: 0, host: "127.0.0.1", hmr: false, watch: null }
          })
          await created.listen()
          return created
        }),
        (running) => Effect.promise(() => running.close())
      )
      const address = server.httpServer?.address()
      const base = typeof address === "object" && address !== null ? `http://127.0.0.1:${address.port}/` : ""
      const browserType = yield* engine
      const browser: Browser = yield* Effect.acquireRelease(
        Effect.promise(() => browserType.launch()),
        (launched) => Effect.promise(() => launched.close())
      )
      const page = yield* Effect.promise(() => browser.newPage({ viewport: { width: 1440, height: 1000 } }))

      const open = Effect.fnUntraced(function* (route: string, options?: { readonly colorScheme?: "light" | "dark" }) {
        yield* Effect.promise(() =>
          page.emulateMedia({ colorScheme: options?.colorScheme ?? "light", reducedMotion: "reduce" })
        )
        yield* Effect.promise(() => navigate(page, `${base}demos/${route}`))
      })

      const box = (selector: string) =>
        Effect.promise(async () => {
          const b = await page.locator(selector).first().boundingBox()
          if (b === null) throw new Error(`no box for ${selector}`)
          return b
        })

      const style: GalleryPage["style"] = (selector, properties, pseudo) =>
        Effect.promise(() =>
          page
            .locator(selector)
            .first()
            .evaluate(
              (el, [props, pseudoElement]) => {
                const cs = getComputedStyle(el, pseudoElement ?? null)
                return Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)]))
              },
              [properties, pseudo] as const
            )
        ).pipe(
          Effect.flatMap(Schema.decodeUnknownEffect(Schema.Record(Schema.Literals(properties), Schema.String))),
          Effect.orDie
        )

      return Gallery.of({ page, open, box, style })
    })
  )
}

const channel = (n: number) => Math.round(n).toString(16).padStart(2, "0")

/**
 * A computed CSS color as `#rrggbb`, or `#rrggbbaa` when not opaque. Accepts
 * `rgb()`, `rgba()` and `color(srgb ...)`.
 */
export const hex = (css: string): string => {
  let m = css.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/)
  if (m) {
    const a = m[4] === undefined ? 1 : Number(m[4])
    return `#${channel(Number(m[1]))}${channel(Number(m[2]))}${channel(Number(m[3]))}${a < 1 ? channel(a * 255) : ""}`
  }
  m = css.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/)
  if (m) {
    const a = m[4] === undefined ? 1 : Number(m[4])
    return `#${channel(Number(m[1]) * 255)}${channel(Number(m[2]) * 255)}${channel(Number(m[3]) * 255)}${
      a < 1 ? channel(a * 255) : ""
    }`
  }
  return css
}

/** Pixels from a computed length such as `"16px"`. */
export const px = (css: string): number => Number.parseFloat(css)
