// Radio buttons: sizes and colors against
// https://m3.material.io/components/radio-button/specs and the md.comp.radio-button tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const radio = (demo: string, index: number) => `[data-demo="${demo}"] .md-radio >> nth=${index}`

const waitAttr = (g: Gallery["Service"], selector: string, name: string, value: string) =>
  Effect.promise(() =>
    g.page
      .locator(selector)
      .first()
      .evaluate(
        (el, [attribute, expected]) =>
          new Promise<void>((resolve, reject) => {
            const start = performance.now()
            const tick = () => {
              if (el.getAttribute(attribute) === expected) resolve()
              else if (performance.now() - start > 2000) reject(new Error(`${attribute} never became ${expected}`))
              else requestAnimationFrame(tick)
            }
            tick()
          }),
        [name, value] as const
      )
  )

layer(Gallery.layer)("Radio conformance", (it) => {
  it.effect("a 20dp ring and 10dp dot in a 40dp state layer, 48dp target", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("radio")
      const root = yield* g.box(radio("states", 0))
      assert.strictEqual(root.width, 40)
      assert.strictEqual(root.height, 40)
      const target = yield* g.box(`${radio("states", 0)} >> .md-touch-target`)
      assert.strictEqual(target.width, 48)
      assert.strictEqual(target.height, 48)
      const icon = yield* g.box(`${radio("states", 0)} >> .md-radio__icon`)
      assert.strictEqual(icon.width, 20)
      assert.strictEqual(icon.x - root.x, 10)
      assert.strictEqual(icon.y - root.y, 10)
      const ring = yield* g.style(`[data-demo="states"] .md-radio__ring`, ["border-top-width"])
      assert.strictEqual(px(ring["border-top-width"]), 2)
      const dot = yield* g.box(`[data-demo="states"] .md-radio__dot`)
      assert.strictEqual(dot.width, 10)
      assert.strictEqual(dot.height, 10)
      const margin = yield* g.style(`[data-demo="states"] .md-radio`, ["margin-top"])
      assert.strictEqual(px(margin["margin-top"]), 4, "48dp footprint")
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("radio")
      const color = (selector: string) => g.style(selector, ["color"]).pipe(Effect.map((s) => hex(s.color)))
      assert.strictEqual(yield* color(`[data-demo="states"] .md-radio[data-checked] .md-radio__icon`), "#6750a4")
      assert.strictEqual(yield* color(`[data-demo="states"] .md-radio[data-unchecked] .md-radio__icon`), "#49454f")
      assert.strictEqual(yield* color(`[data-demo="disabled"] .md-radio[data-checked] .md-radio__icon`), "#1d1b2061")
      assert.strictEqual(yield* color(`[data-demo="error"] .md-radio[data-unchecked] .md-radio__icon`), "#b3261e")
      const label = yield* g.style(`[data-demo="labels"] .md-radio-field__label`, ["font-size", "line-height"])
      assert.strictEqual(px(label["font-size"]), 16, "body large")
      assert.strictEqual(px(label["line-height"]), 24)
    })
  )

  it.effect("one tab stop; arrow keys move focus and pick, skipping disabled radios", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("radio")
      const tabindexes = yield* Effect.promise(() =>
        g.page
          .locator(`[data-demo="labels"] .md-radio`)
          .evaluateAll((els) => els.map((el) => el.getAttribute("tabindex")))
      )
      assert.deepStrictEqual(tabindexes, ["-1", "0", "-1", "-1"])
      const group = g.page.getByRole("radiogroup", { name: "Size" })
      assert.strictEqual(yield* Effect.promise(() => group.count()), 1)
      yield* Effect.promise(() => g.page.getByRole("radio", { name: "Medium" }).focus())
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      yield* waitAttr(g, `[data-demo="labels"] .md-radio >> nth=2`, "aria-checked", "true")
      // "Huge" is disabled: the next ArrowDown wraps to "Small".
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      yield* waitAttr(g, `[data-demo="labels"] .md-radio >> nth=0`, "aria-checked", "true")
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.getAttribute("aria-checked"))
      )
      assert.strictEqual(focused, "true")
      // A click on the label picks its radio.
      yield* Effect.promise(() => g.page.getByText("Large").click())
      yield* waitAttr(g, `[data-demo="labels"] .md-radio >> nth=2`, "aria-checked", "true")
    })
  )

  it.effect("with nothing picked, Tab enters on the first radio and Shift+Tab on the last", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("radio")
      const focused = Effect.promise(() =>
        g.page.evaluate(
          () =>
            new Promise<string>((r) =>
              setTimeout(() => r(document.activeElement?.closest("label")?.textContent ?? ""), 50)
            )
        )
      )
      yield* Effect.promise(() => g.page.locator(`[data-demo="before-none"]`).focus())
      yield* Effect.promise(() => g.page.keyboard.press("Tab"))
      assert.strictEqual(yield* focused, "Free")
      // Still one tab stop.
      yield* Effect.promise(() => g.page.keyboard.press("Tab"))
      assert.strictEqual(
        yield* Effect.promise(() => g.page.evaluate(() => document.activeElement?.getAttribute("data-demo"))),
        "after-none"
      )
      yield* Effect.promise(() => g.page.locator(`[data-demo="after-none"]`).focus())
      yield* Effect.promise(() => g.page.keyboard.press("Shift+Tab"))
      assert.strictEqual(yield* focused, "Paid")
    })
  )
})
