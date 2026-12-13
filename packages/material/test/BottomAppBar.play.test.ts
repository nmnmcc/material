// BottomAppBar: hide-on-scroll reducer, toolbar of actions, FAB, hidden state.
import { assert, describe, layer } from "@effect/vitest"
import { it as plain } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  BottomAppBar,
  initialBottomAppBarScroll,
  scrollBottomAppBar
} from "../src/components/BottomAppBar/BottomAppBar.ts"

describe("scrollBottomAppBar", () => {
  plain("hides on the way down and shows on the way up or at the top", () => {
    let s = scrollBottomAppBar(initialBottomAppBarScroll, 30)
    assert.isTrue(s.hidden)
    s = scrollBottomAppBar(s, 30)
    assert.isTrue(s.hidden)
    s = scrollBottomAppBar(s, 20)
    assert.isFalse(s.hidden)
    s = scrollBottomAppBar(scrollBottomAppBar(s, 200), 0)
    assert.isFalse(s.hidden)
  })
})

const DemoMessage = UiSchema.TaggedEnum({ Pressed: { label: Schema.String } })

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ hidden: Schema.Boolean }),
  model: Schema.Struct({ last: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ last: "" }),
  update: { Pressed: ($, { label }) => $.evolve({ last: () => label }) },
  view: (h, model) =>
    h.div(
      BottomAppBar(h, {
        label: "Note actions",
        actions: [
          { icon: "check_box", label: "New list", onPress: DemoMessage.Pressed({ label: "list" }) },
          { icon: "brush", label: "New drawing", onPress: DemoMessage.Pressed({ label: "drawing" }) },
          { icon: "mic", label: "New voice note", disabled: true }
        ],
        fab: { icon: "add", label: "New note", onPress: DemoMessage.Pressed({ label: "note" }) },
        hidden: h.props.hidden
      }),
      h.output.children(`last: ${model.last}`)
    )
})

const button = (name: string) => HtmlLocator.role("button", { name })

layer(TestHost.layer(), { buildPerTest: true })("BottomAppBar", (it) => {
  it.effect("is a toolbar of actions and a FAB", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { hidden: false })
      yield* play.expect(HtmlLocator.role("toolbar", { name: "Note actions" })).toExist()
      yield* play.click(button("New drawing"))
      yield* play.expect(Locator.text("last: drawing")).toExist()
      yield* play.click(button("New note"))
      yield* play.expect(Locator.text("last: note")).toExist()
      yield* play.focus(button("New list"))
      yield* play.keydown(button("New list"), "ArrowRight")
      yield* play.expect(button("New drawing")).toBeFocused()
    })
  )

  it.effect("hidden, it leaves the tab order", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { hidden: true })
      yield* play.expect(Locator.className("md-bottom-app-bar")).toHaveAttribute("data-hidden", "")
      yield* play.expect(Locator.className("md-bottom-app-bar")).toHaveAttribute("inert", "")
    })
  )
})
