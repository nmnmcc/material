// Sliders: markup and ARIA.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { RangeSlider, Slider } from "../src/components/Slider/Slider.ts"

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      Slider(h, {
        key: "volume",
        label: "Volume",
        value: 30,
        min: 0,
        max: 50,
        step: 5,
        size: "large",
        name: "volume",
        disabled: h.props.disabled
      }),
      RangeSlider(h, {
        key: "price",
        label: "Price",
        handleLabels: ["Lowest price", "Highest price"],
        value: [10, 90],
        valueText: (price) => `$${price}`,
        disabled: h.props.disabled
      })
    )
})

const volume = HtmlLocator.role("slider", { name: "Volume" })
const lowest = HtmlLocator.role("slider", { name: "Lowest price" })
const highest = HtmlLocator.role("slider", { name: "Highest price" })

describe("Slider", () => {
  it.effect("each handle is a range input named for what it sets", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { disabled: false })
      s.expect(volume)
        .toHaveAttributes({ type: "range", min: "0", max: "50", step: "5", "aria-valuenow": "30", name: "volume" })
        .expect(HtmlLocator.role("group", { name: "Price" }))
        .toExist()
        .expect(lowest)
        .toHaveAttribute("aria-valuenow", "10")
        .expect(lowest)
        .toHaveAttribute("aria-valuetext", "$10")
        .expect(highest)
        .toHaveAttribute("aria-valuetext", "$90")
    })
  )

  it.effect("the size is a modifier and the positions are fractions", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { disabled: false })
      s.expect(Locator.className("md-slider--l"))
        .toExist()
        .expect(Locator.className("md-slider--range"))
        .toExist()
        .expect(Locator.className("md-slider__handle").pipe(Locator.inside(Locator.className("md-slider--standard"))))
        .toHaveAttribute("data-index", "0")
    })
  )

  it.effect("disabled sliders disable every handle", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { disabled: true })
      s.expect(volume)
        .toBeDisabled()
        .expect(lowest)
        .toBeDisabled()
        .expect(highest)
        .toBeDisabled()
        .expect(Locator.className("md-slider--standard"))
        .toHaveAttribute("data-disabled", "")
    })
  )
})
