// Carousel layouts, padding, gaps, item states and keyboard against the carousel
// specs and md.comp.carousel-item. https://m3.material.io/components/carousel/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion, until } from "./Gallery.ts"

interface Item {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

const items = (page: Gallery["Service"]["page"], demo: string) =>
  Effect.promise(() =>
    page.locator(`[data-demo="${demo}"]`).evaluate((el) => {
      const base = el.querySelector(".md-carousel")!.getBoundingClientRect()
      return (
        [...el.querySelectorAll(".md-carousel__item")]
          .map((item) => item.getBoundingClientRect())
          // What the viewport shows of each item.
          .map((r) => ({ x: Math.max(r.x, base.x), right: Math.min(r.right, base.right), y: r.y, height: r.height }))
          .filter((r) => r.right - r.x > 0.5)
          .map((r) => ({
            x: Math.round(r.x - base.x),
            y: Math.round(r.y - base.y),
            width: Math.round(r.right - r.x),
            height: Math.round(r.height)
          }))
      )
    })
  ) as Effect.Effect<ReadonlyArray<Item>>

const scrollTo = (page: Gallery["Service"]["page"], demo: string, left: number) =>
  Effect.promise(async () => {
    await page
      .locator(`[data-demo="${demo}"] .md-carousel__viewport`)
      .evaluate((el, l) => el.scrollTo({ left: l, behavior: "instant" }), left)
    await settleMotion(page)
  })

const widths = (list: ReadonlyArray<Item>) => list.map((item) => item.width)

// The keylines animate only without a reduced-motion preference. Every
// carousel hears of the change, measures and arranges its items before a
// spec reads them: a slow engine is not done after any fixed wait.
const open = (g: Gallery["Service"]) =>
  Effect.gen(function* () {
    yield* g.open("carousel")
    yield* Effect.promise(async () => {
      await g.page.emulateMedia({ reducedMotion: "no-preference" })
      await until(g.page, () =>
        [...document.querySelectorAll('[aria-roledescription="carousel"]')].every(
          (carousel) => carousel.hasAttribute("data-measured") && !carousel.hasAttribute("data-reduced-motion")
        )
      )
      await settleMotion(g.page)
    })
  })

layer(Gallery.layer)("Carousel conformance", (it) => {
  it.effect("multi-browse at 412dp: large, medium and small items, 8dp apart, in 16/8dp padding", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      const list = yield* items(g.page, "multi-browse")
      // Compose's arrangement for a 188dp large item; small stays within 40–56dp.
      assert.deepStrictEqual(widths(list), [188, 122, 54])
      assert.deepStrictEqual(
        list.map((item) => item.x),
        [16, 212, 342]
      )
      assert.strictEqual(list[0]!.y, 8)
      assert.strictEqual(list[0]!.height, 204)
      const box = yield* g.box('[data-demo="multi-browse"] .md-carousel')
      assert.strictEqual(box.height, 220)
      const s = yield* g.style('[data-demo="multi-browse"] .md-carousel__item', ["border-top-left-radius"])
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
    })
  )

  it.effect("multi-browse snaps the next item into the large keyline and ends large", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      yield* scrollTo(g.page, "multi-browse", 196)
      assert.deepStrictEqual(widths(yield* items(g.page, "multi-browse")), [188, 122, 54])
      yield* scrollTo(g.page, "multi-browse", 1e5)
      const end = yield* items(g.page, "multi-browse")
      assert.deepStrictEqual(widths(end), [54, 122, 188])
      assert.deepStrictEqual(
        end.map((item) => item.x),
        [16, 78, 208]
      )
    })
  )

  it.effect("the label: title medium in white over the scrim, 16dp in", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      const caption = '[data-demo="multi-browse"] .md-carousel__item .md-carousel__caption'
      const s = yield* g.style(caption, ["padding-left", "padding-bottom", "color"])
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["padding-bottom"]), 16)
      assert.strictEqual(hex(s.color), "#ffffff")
      const label = yield* g.style(`${caption} .md-carousel__label`, ["font-size", "line-height"])
      assert.strictEqual(px(label["font-size"]), 16)
      assert.strictEqual(px(label["line-height"]), 24)
    })
  )

  it.effect("uncontained: 154dp items, the last cut by the container's edge at 72dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      assert.deepStrictEqual(widths(yield* items(g.page, "uncontained")), [154, 154, 72])
    })
  )

  it.effect("hero: 316 + 56dp; center-aligned hero: 56 + 252 + 56dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      assert.deepStrictEqual(widths(yield* items(g.page, "hero")), [316, 56])
      yield* scrollTo(g.page, "hero-center", 252)
      const center = yield* items(g.page, "hero-center")
      assert.deepStrictEqual(widths(center), [56, 252, 56])
      assert.deepStrictEqual(
        center.map((item) => item.x),
        [16, 80, 340]
      )
    })
  )

  it.effect("full-screen: one 412 x 892dp item with 28dp corners, scrolling vertically", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      const rects = (top: number) =>
        Effect.promise(async () => {
          const viewport = g.page.locator('[data-demo="full-screen"] .md-carousel__viewport')
          await viewport.evaluate((el, t) => el.scrollTo({ top: t, behavior: "instant" }), top)
          await settleMotion(g.page)
          return viewport.evaluate((el) => {
            const base = el.getBoundingClientRect()
            return {
              scrollTop: el.scrollTop,
              scrollLeft: el.scrollLeft,
              items: [...el.querySelectorAll(".md-carousel__item")]
                .map((item) => item.getBoundingClientRect())
                .map((r) => ({
                  x: r.x - base.x,
                  top: Math.max(r.top, base.top) - base.top,
                  bottom: Math.min(r.bottom, base.bottom) - base.top,
                  width: r.width
                }))
                .filter((r) => r.bottom - r.top > 0.5)
                .map((r) => ({
                  x: Math.round(r.x),
                  y: Math.round(r.top),
                  width: Math.round(r.width),
                  height: Math.round(r.bottom - r.top)
                }))
            }
          })
        })
      const start = yield* rects(0)
      assert.deepStrictEqual(start.items, [{ x: 0, y: 0, width: 412, height: 892 }])
      const s = yield* g.style('[data-demo="full-screen"] .md-carousel__item', ["border-top-left-radius"])
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      const v = yield* g.style('[data-demo="full-screen"] .md-carousel__viewport', [
        "overflow-x",
        "overflow-y",
        "scroll-snap-type"
      ])
      assert.strictEqual(v["overflow-x"], "hidden")
      assert.strictEqual(v["scroll-snap-type"], "y mandatory")
      // Scrolled down by one item, it snaps the second item into place, 8dp further.
      const next = yield* rects(700)
      // md: full-screen items are 16dp apart.
      assert.strictEqual(next.scrollTop, 908)
      assert.strictEqual(next.scrollLeft, 0)
      assert.deepStrictEqual(next.items, [{ x: 0, y: 0, width: 412, height: 892 }])
      // Mid-scroll (snapping disabled), the outgoing item narrows at the top as the next rises from the bottom.
      yield* Effect.promise(() =>
        g.page.locator('[data-demo="full-screen"] .md-carousel__viewport').evaluate((el) => {
          el.style.scrollSnapType = "none"
        })
      )
      const mid = yield* rects(454)
      assert.deepStrictEqual(
        mid.items.map((item) => item.height),
        [438, 438]
      )
      assert.deepStrictEqual(
        mid.items.map((item) => item.y),
        [0, 454]
      )
    })
  )

  it.effect("full-screen keyboard: Down and Up move between items, Left and Right don't", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      const state = yield* Effect.promise(async () => {
        await g.page.locator('[data-demo="full-screen"] [aria-roledescription="slide"]').first().focus()
        await g.page.keyboard.press("ArrowRight")
        await settleMotion(g.page)
        const afterRight = await g.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
        await g.page.keyboard.press("ArrowDown")
        await settleMotion(g.page)
        const afterDown = await g.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
        const top = await g.page
          .locator('[data-demo="full-screen"] .md-carousel__viewport')
          .evaluate((el) => Math.round(el.scrollTop))
        await g.page.keyboard.press("End")
        await settleMotion(g.page)
        const afterEnd = await g.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
        return { afterRight, afterDown, top, afterEnd }
      })
      assert.deepStrictEqual(state, {
        afterRight: "Lakeside, 1 of 6",
        afterDown: "Canyon, 2 of 6",
        top: 908,
        afterEnd: "Harbour, 6 of 6"
      })
    })
  )

  it.effect("keyboard: arrows move focus and scroll the item into the large keyline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      yield* Effect.promise(async () => {
        await g.page.locator('[data-demo="multi-browse"] [aria-roledescription="slide"]').first().focus()
        await g.page.keyboard.press("ArrowRight")
        await g.page.keyboard.press("ArrowRight")
        await settleMotion(g.page)
      })
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? null)
      )
      assert.strictEqual(focused, "Glacier, 3 of 10")
      const list = yield* items(g.page, "multi-browse")
      assert.deepStrictEqual(widths(list), [188, 122, 54])
      const region = yield* Effect.promise(() =>
        g.page
          .locator('[data-demo="multi-browse"] .md-carousel')
          .evaluate((el) => [el.getAttribute("role"), el.getAttribute("aria-roledescription")])
      )
      assert.deepStrictEqual(region, ["region", "carousel"])
    })
  )

  it.effect("items: surface container, hover level 1 and a ripple when pressable, outline variant", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      const item = '[data-demo="multi-browse"] .md-carousel__item'
      const s = yield* g.style(item, ["background-color", "box-shadow"])
      assert.strictEqual(hex(s["background-color"]), "#fef7ff")
      assert.strictEqual(s["box-shadow"], "none")
      yield* Effect.promise(() => g.page.locator(item).first().hover())
      yield* g.settle(item)
      const hovered = yield* g.style(item, ["box-shadow"])
      assert.notStrictEqual(hovered["box-shadow"], "none")
      const ripples = yield* Effect.promise(() => g.page.locator(`${item} > .md-ripple`).count())
      assert.strictEqual(ripples, 10)
      // The content fills a pressable item and sits under its state layer.
      const fill = yield* Effect.promise(() =>
        g.page
          .locator(item)
          .first()
          .evaluate((el) => {
            const content = el.querySelector(".md-carousel__content")!
            return [
              el.getBoundingClientRect().height,
              content.getBoundingClientRect().height,
              getComputedStyle(content).zIndex
            ]
          })
      )
      assert.deepStrictEqual(fill, [204, 204, "-1"])
      const outline = yield* g.style(
        '[data-demo="multi-browse-outlined"] .md-carousel__item',
        ["border-top-color", "border-top-width"],
        "::after"
      )
      assert.strictEqual(hex(outline["border-top-color"]), "#79747e")
      assert.strictEqual(px(outline["border-top-width"]), 1)
      yield* Effect.promise(() => g.page.locator(item).first().click())
      const status = yield* Effect.promise(() => g.page.getByRole("status").textContent())
      assert.strictEqual(status, "Opened Lakeside")
    })
  )

  it.effect("uncontained layouts scroll freely; multi-aspect items keep their ratios", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      for (const demo of ["uncontained", "multi-aspect"]) {
        const v = yield* g.style(`[data-demo="${demo}"] .md-carousel__viewport`, ["scroll-snap-type"])
        assert.strictEqual(v["scroll-snap-type"], "none", demo)
      }
      const sizes = yield* Effect.promise(() =>
        g.page
          .locator('[data-demo="multi-aspect"] .md-carousel__item')
          .evaluateAll((els) => els.slice(0, 3).map((el) => Math.round(el.getBoundingClientRect().width)))
      )
      // 204dp tall items at 16:9, 9:16 and 1:1, 8dp apart after 16dp leading padding.
      assert.deepStrictEqual(sizes, [363, 115, 204])
      const list = yield* items(g.page, "multi-aspect")
      assert.deepStrictEqual(
        list.slice(0, 2).map((item) => item.x),
        [16, 387]
      )
    })
  )

  it.effect("reduced motion: every item keeps the large size", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* open(g)
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "reduce" }))
      yield* g.until(() =>
        [...document.querySelectorAll('[aria-roledescription="carousel"]')].every((carousel) =>
          carousel.hasAttribute("data-reduced-motion")
        )
      )
      yield* g.settle()
      const list = yield* items(g.page, "multi-browse")
      // Items run on past the trailing edge, where the next one shows.
      assert.deepStrictEqual(widths(list), [188, 188, 4])
      assert.deepStrictEqual(
        list.map((item) => item.x),
        [16, 212, 408]
      )
    })
  )
})
