// Tabs: roles, keys, activation, badges and events.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { type Tab, Tabs } from "../src/components/Tabs/Tabs.ts"

const tabs: ReadonlyArray<Tab> = [
  { value: "flights", label: "Flights" },
  { value: "hotels", label: "Hotels" },
  { value: "cars", label: "Cars", disabled: true },
  { value: "trains", label: "Trains" }
]

const TabsMessage = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ activation: Schema.Literals(["automatic", "manual"]) }),
  model: Schema.Struct({ value: Schema.String }),
  message: TabsMessage
}).make({
  init: () => ({ value: "flights" }),
  update: { Selected: ($, { value }) => $.evolve({ value: () => value }) },
  view: (h, model) =>
    h.div(
      Tabs(h, {
        label: "Travel",
        value: model.value,
        tabs,
        activation: h.props.activation,
        onSelect: (value) => TabsMessage.Selected({ value }),
        panel: (value) => [h.p.children(`Panel ${value}`)]
      }),
      h.output.children(`current: ${model.value}`)
    )
})

const tab = (name: string) => HtmlLocator.role("tab", { name })

layer(TestHost.layer(), { buildPerTest: true })("Tabs", (it) => {
  it.effect("a press selects a tab and shows its panel", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { activation: "automatic" })
      yield* play.expect(tab("Flights")).toHaveAttribute("tabindex", "0")
      yield* play.expect(tab("Hotels")).toHaveAttribute("tabindex", "-1")
      yield* play.click(tab("Hotels"))
      yield* play.expect(Locator.text("current: hotels")).toExist()
      yield* play.expect(tab("Hotels")).toHaveAttribute("aria-selected", "true")
      yield* play.expect(HtmlLocator.role("tabpanel")).toHaveText("Panel hotels")
    })
  )

  it.effect("arrow keys move and select; a disabled tab takes focus but isn't selected", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { activation: "automatic" })
      yield* play.focus(tab("Flights"))
      yield* play.press("ArrowRight")
      yield* play.expect(Locator.text("current: hotels")).toExist()
      yield* play.press("ArrowRight")
      yield* play.expect(tab("Cars")).toHaveAttribute("tabindex", "0")
      yield* play.expect(Locator.text("current: hotels")).toExist()
      yield* play.press("ArrowRight")
      yield* play.expect(Locator.text("current: trains")).toExist()
    })
  )

  // Space reaches the tab through a DOM listener, which the test host doesn't
  // run; the gallery's conformance spec presses it in a browser.
  it.effect("with manual activation, moving focus doesn't select", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { activation: "manual" })
      yield* play.focus(tab("Flights"))
      yield* play.press("ArrowRight")
      yield* play.expect(Locator.text("current: flights")).toExist()
      yield* play.expect(tab("Hotels")).toHaveAttribute("tabindex", "0")
      yield* play.click(tab("Hotels"))
      yield* play.expect(Locator.text("current: hotels")).toExist()
    })
  )
})
