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

/*
 * Waiting. A spec never sleeps for a fixed time: it waits for what the time
 * stood for, so that a slow runner only takes longer and a fast one never
 * reads too early. (A pause that is part of a gesture, such as holding still
 * before a release, is input, not a wait.) Pick the narrowest wait that fits:
 *
 * - `frames`: a render the last input started has reached the page (a state
 *   change with no motion, or motion that reduced motion skips).
 * - `settleMotion`: the motion of a part, or of the page, has ended, scrolling
 *   included.
 * - `until`: anything else that becomes true (a timer such as a tooltip's
 *   delay has fired, a scroll has snapped, a value has been picked).
 *
 * A spec that reads motion mid-flight does not race it either: `seekMotion`
 * holds every animation at a given time, and `finishMotion` lets them end.
 *
 * Each has an Effect form on `GalleryPage` (`frames`, `settle`, `until`,
 * `seek`, `finish`).
 */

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
  await settleMotion(page)
}

/** Waits `count` animation frames (two by default: one to render, one to paint). */
export const frames = (page: Page, count = 2): Promise<void> =>
  page.evaluate(async (n) => {
    for (let i = 0; i < n; i++) await new Promise((resolve) => requestAnimationFrame(resolve))
  }, count)

/**
 * Waits until the motion of the first match of `selector` (the whole page by
 * default) and its subtree has ended: for three frames in a row no animation
 * that ends has been running and nothing on the page has scrolled (a smooth
 * scroll, a snap or a scroll driven from script is motion too). A scroller
 * counts as scrolling until it reports `scrollend`, where the engine has it:
 * Firefox can go frames without a scroll event near the end of a smooth
 * scroll. The frames
 * let what the last input set off show up first, even when it goes through a
 * measurement (a resize observer renders again a frame later). It waits on
 * each animation it sees, then looks again, because a spring retargeted
 * mid-way cancels its animation and starts another: a cancelled animation
 * counts as ended, never as a failure. Endless animations are not waited for,
 * and a part that keeps starting new ones is given 5 seconds at most.
 */
export const settleMotion = (page: Page, selector = ":root"): Promise<void> =>
  page
    .locator(selector)
    .first()
    .evaluate(async (root) => {
      const deadline = performance.now() + 5000
      let scrolled = false
      const scrolling = new Set<EventTarget | null>()
      const ends = "onscrollend" in window
      const onScroll = (event: Event) => {
        scrolled = true
        if (ends) scrolling.add(event.target)
      }
      const onScrollEnd = (event: Event) => {
        scrolling.delete(event.target)
      }
      // Scroll events do not bubble, but they pass the document on capture.
      document.addEventListener("scroll", onScroll, { capture: true, passive: true })
      document.addEventListener("scrollend", onScrollEnd, { capture: true, passive: true })
      let quiet = 0
      while (quiet < 3 && performance.now() < deadline) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        // `getAnimations` brings styles up to date, so a transition the last
        // render started is already among them.
        const running = root
          .getAnimations({ subtree: true })
          .filter(
            (animation) =>
              animation.playState === "running" && Number.isFinite(animation.effect?.getComputedTiming().endTime)
          )
        if (running.length === 0) {
          quiet = scrolled || scrolling.size > 0 ? 0 : quiet + 1
          scrolled = false
          continue
        }
        quiet = 0
        await Promise.race([
          Promise.all(running.map((animation) => animation.finished.catch(() => undefined))),
          new Promise((resolve) => setTimeout(resolve, deadline - performance.now()))
        ])
      }
      document.removeEventListener("scroll", onScroll, { capture: true })
      document.removeEventListener("scrollend", onScrollEnd, { capture: true })
    })

/**
 * Holds the motion under the first match of `selector` at `time` ms into each
 * animation that ends, so that what is read next is that moment, however long
 * the input took to land. It waits two frames first, so the motion the last
 * input started has begun, and one after, so that parts drawn from an
 * animation's clock (a chart's marks) have caught up. Seek again to move on;
 * `finishMotion` lets go.
 */
export const seekMotion = (page: Page, selector: string, time: number): Promise<void> =>
  page
    .locator(selector)
    .first()
    .evaluate(async (root, at) => {
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await new Promise((resolve) => requestAnimationFrame(resolve))
      for (const animation of root.getAnimations({ subtree: true })) {
        if (!Number.isFinite(animation.effect?.getComputedTiming().endTime)) continue
        animation.pause()
        animation.currentTime = at
      }
      await new Promise((resolve) => requestAnimationFrame(resolve))
    }, time)

/** Ends the motion under the first match of `selector` at once, held or not, and waits as `settleMotion` does. */
export const finishMotion = async (page: Page, selector: string): Promise<void> => {
  await page
    .locator(selector)
    .first()
    .evaluate((root) => {
      for (const animation of root.getAnimations({ subtree: true })) {
        if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish()
      }
    })
  await settleMotion(page, selector)
}

// A page with which to name the type of a function run in a page.
declare const anyPage: Page

/** A function run in the page, given an argument back as plain data. */
export type InPage<Arg> = Exclude<Parameters<typeof anyPage.waitForFunction<unknown, Arg>>[0], string>

/**
 * Waits until `predicate`, run in the page with `arg` on every frame, returns
 * a truthy value. It fails after 5 seconds, naming the predicate.
 */
export function until(page: Page, predicate: () => unknown): Promise<void>
export function until<const Arg>(page: Page, predicate: InPage<Arg>, arg: Arg): Promise<void>
export async function until(page: Page, predicate: InPage<unknown>, arg?: unknown): Promise<void> {
  try {
    await page.waitForFunction(predicate, arg, { timeout: 5000 })
  } catch (cause) {
    throw new Error(`never true: ${predicate.toString()}`, { cause })
  }
}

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
  /** Waits `count` animation frames, as `frames` does. */
  readonly frames: (count?: number) => Effect.Effect<void>
  /** Waits until the motion of `selector` (the whole page by default) has ended, as `settleMotion` does. */
  readonly settle: (selector?: string) => Effect.Effect<void>
  /** Holds the motion under `selector` at `time` ms, as `seekMotion` does. */
  readonly seek: (selector: string, time: number) => Effect.Effect<void>
  /** Ends the motion under `selector`, as `finishMotion` does. */
  readonly finish: (selector: string) => Effect.Effect<void>
  /** Waits until `predicate` holds in the page, as `until` does. */
  readonly until: {
    (predicate: () => unknown): Effect.Effect<void>
    <const Arg>(predicate: InPage<Arg>, arg: Arg): Effect.Effect<void>
  }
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

      function waitUntil(predicate: () => unknown): Effect.Effect<void>
      function waitUntil<const Arg>(predicate: InPage<Arg>, arg: Arg): Effect.Effect<void>
      function waitUntil(predicate: InPage<unknown>, arg?: unknown): Effect.Effect<void> {
        return Effect.promise(() => until(page, predicate, arg))
      }

      return Gallery.of({
        page,
        open,
        box,
        style,
        frames: (count) => Effect.promise(() => frames(page, count)),
        settle: (selector) => Effect.promise(() => settleMotion(page, selector)),
        seek: (selector, time) => Effect.promise(() => seekMotion(page, selector, time)),
        finish: (selector) => Effect.promise(() => finishMotion(page, selector)),
        until: waitUntil
      })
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
