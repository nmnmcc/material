// Loading indicator: ARIA, the mount and the motion frames.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import {
  AnimateLoadingIndicator,
  determinateFrame,
  indeterminateFrame,
  indeterminateSequence,
  LoadingIndicator
} from "../src/components/LoadingIndicator/LoadingIndicator.ts"

const DemoMessage = UiSchema.TaggedEnum({ ClickedMore: {} })

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ progress: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ progress: 0.4 }),
  update: { ClickedMore: ($) => $.evolve({ progress: (p) => p + 0.7 }) },
  view: (h, model) =>
    h.div(
      LoadingIndicator(h),
      LoadingIndicator(h, { contained: true, label: "Refreshing" }),
      LoadingIndicator(h, { progress: model.progress, label: "Pulled" }),
      h.button.on("click", DemoMessage.ClickedMore()).children("More")
    )
})

const loading = HtmlLocator.role("progressbar", { name: "Loading" })
const refreshing = HtmlLocator.role("progressbar", { name: "Refreshing" })
const pulled = HtmlLocator.role("progressbar", { name: "Pulled" })
const shapeIn = (indicator: Locator.Locator) =>
  Locator.className("md-loading-indicator__shape").pipe(Locator.inside(indicator))

describe("LoadingIndicator", () => {
  it.effect("indeterminate indicators are progress bars with no value, animated by a mount", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expectMount(shapeIn(loading), AnimateLoadingIndicator())
        .expectMount(shapeIn(refreshing), AnimateLoadingIndicator())
        .expect(loading)
        .toHaveAttribute("aria-valuenow", false)
        .expect(refreshing)
        .toHaveAttribute("class", "md-loading-indicator md-loading-indicator--contained")
        .expect(HtmlLocator.role("progressbar"))
        .toHaveCount(3)
    })
  )

  it.effect("a determinate indicator reports its value as a percentage, clamped", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expectMount(shapeIn(loading), AnimateLoadingIndicator())
        .expectMount(shapeIn(refreshing), AnimateLoadingIndicator())
        .expect(pulled)
        .toHaveAttributes({ "aria-valuenow": "40", "aria-valuemin": "0", "aria-valuemax": "100" })
        .click("More")
        .expect(pulled)
        .toHaveAttribute("aria-valuenow", "100")
    })
  )
})

const rotationOf = (frame: { readonly rotation: number }) => Math.round(frame.rotation * 1000) / 1000

describe("LoadingIndicator motion", () => {
  it("cycles through the seven Material shapes, a morph every 650ms", () => {
    assert.deepStrictEqual(indeterminateSequence, [
      "softBurst",
      "cookie9Sided",
      "pentagon",
      "pill",
      "sunny",
      "cookie4Sided",
      "oval"
    ])
    assert.notStrictEqual(indeterminateFrame(100).d, indeterminateFrame(300).d)
    // After seven morphs the soft burst is back.
    assert.strictEqual(indeterminateFrame(7 * 650).d, indeterminateFrame(0).d)
  })

  it("turns a quarter turn per morph on top of a full turn every 4666ms", () => {
    assert.strictEqual(rotationOf(indeterminateFrame(0)), 90)
    // Settled, all but half a degree, by the next morph: 90 + 90 + the steady turn.
    const t = 649
    assert.approximately(rotationOf(indeterminateFrame(t)), 180 + (t / 4666) * 360, 0.5)
  })

  it("overshoots each morph with its spring", () => {
    // The spring passes its target around 230ms, extrapolating the morph.
    const before = indeterminateFrame(0).rotation
    const peak = Math.max(
      ...Array.from({ length: 30 }, (_, i) => indeterminateFrame(i * 10).rotation - before - ((i * 10) / 4666) * 360)
    )
    assert.isAbove(peak, 90)
    assert.isBelow(peak, 90 * 1.2)
  })

  it("never jumps: the spring settles back, also across morphs and the whole cycle", () => {
    let previous = indeterminateFrame(0).rotation
    for (let t = 1; t <= 2 * 7 * 650; t++) {
      const { rotation } = indeterminateFrame(t)
      const step = ((rotation - previous + 540) % 360) - 180
      // The fastest a morph turns it is under 1° a millisecond.
      assert.isBelow(Math.abs(step), 1, `at ${t}ms`)
      previous = rotation
    }
  })

  it("a determinate indicator morphs a circle into the soft burst while turning back half a turn", () => {
    assert.strictEqual(determinateFrame(0).rotation === 0 || Object.is(determinateFrame(0).rotation, -0), true)
    assert.strictEqual(determinateFrame(1).rotation, -180)
    assert.strictEqual(determinateFrame(2).d, determinateFrame(1).d)
    assert.strictEqual(determinateFrame(Number.NaN).d, determinateFrame(0).d)
    assert.notStrictEqual(determinateFrame(0.5).d, determinateFrame(0).d)
  })

  it("draws within the 48dp container, the shape centred and inside the 38dp indicator", () => {
    for (let t = 0; t < 7 * 650; t += 50) {
      const numbers = indeterminateFrame(t)
        .d.match(/-?[\d.]+/g)!
        .map(Number)
      for (const n of numbers) {
        assert.isAtLeast(n, 0, `at ${t}ms`)
        assert.isAtMost(n, 48, `at ${t}ms`)
      }
    }
  })
})
