// Divider: separator role, orientation and insets.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Divider, DividerSubhead } from "../src/components/Divider/Divider.ts"

const Demo = Html.component({
  name: "Demo",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      Divider(h, { inset: "middle" }).attr("data-testid", "horizontal"),
      Divider(h, { orientation: "vertical", inset: "inset" }).attr("data-testid", "vertical"),
      Divider(h, { decorative: true }).attr("data-testid", "decorative"),
      DividerSubhead(h, { label: "Recent", level: 3 })
    )
})

describe("Divider", () => {
  it.effect("is a separator with its orientation", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expect(Locator.testId("horizontal"))
        .toHaveAttribute("role", "separator")
        .expect(Locator.testId("horizontal"))
        .toHaveAttribute("data-orientation", "horizontal")
        .expect(Locator.testId("horizontal"))
        .toHaveAttribute("class", /md-divider--middle/)
        .expect(Locator.testId("vertical"))
        .toHaveAttribute("aria-orientation", "vertical")
        .expect(Locator.testId("vertical"))
        .toHaveAttribute("class", /md-divider--inset/)
    })
  )

  it.effect("a decorative divider is left out of the accessibility tree", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expect(Locator.testId("decorative")).toHaveAttribute("role", "none")
    })
  )

  it.effect("a subhead with a level is a heading", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, {})
      s.expect(HtmlLocator.role("heading", { name: "Recent", level: 3 })).toExist()
    })
  )
})
