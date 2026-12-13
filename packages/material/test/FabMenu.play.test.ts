// FAB menu opening, picking and closing.
import { assert, layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { FabMenu, FabMenuEvents, type FabMenuItem } from "../src/components/FabMenu/FabMenu.ts"

const DemoMessage = UiSchema.TaggedEnum({
  PickedItem: { value: Schema.String }
})

const items: ReadonlyArray<FabMenuItem> = [
  { value: "note", label: "Note", icon: "edit_note" },
  { value: "list", label: "Checklist", icon: "checklist" },
  { value: "photo", label: "Photo" }
]

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ initialOpen: Schema.Boolean }),
  model: Schema.Struct({ picked: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ picked: "none" }),
  update: { PickedItem: ($, { value }) => $.evolve({ picked: () => value }) },
  view: (h, model) =>
    h.div(
      FabMenu(h, {
        props: { icon: "add", ariaLabel: "Create", items, color: "secondary", initialOpen: h.props.initialOpen },
        onEmit: { Picked: ({ value }) => DemoMessage.PickedItem({ value }) }
      }),
      h.output.children(`picked: ${model.picked}`)
    )
})

const fab = HtmlLocator.role("button", { name: "Create" })
const checklist = HtmlLocator.role("button", { name: "Checklist" })

layer(TestHost.layer(), { buildPerTest: true })("FabMenu", (it) => {
  it.effect("the FAB is a closed disclosure button", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { initialOpen: false })
      yield* play.expect(fab).toHaveAttribute("aria-expanded", "false")
      yield* play.expect(checklist).toBeAbsent()
    })
  )

  it.effect("pressing the FAB opens the menu of items", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { initialOpen: false })
      yield* play.click(fab)
      yield* play.expect(fab).toHaveAttribute("aria-expanded", "true")
      yield* play.expect(HtmlLocator.role("group", { name: "Create" })).toExist()
      yield* play.expect(HtmlLocator.role("button", { name: "Note" })).toExist()
      yield* play.expect(checklist).toExist()
      yield* play.expect(HtmlLocator.role("button", { name: "Photo" })).toExist()
    })
  )

  it.effect("picking an item tells the parent and closes the menu", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(FabMenu, {
        icon: "add",
        ariaLabel: "Create",
        items,
        initialOpen: true
      })
      yield* play.click(checklist)
      yield* play.expect(fab).toHaveAttribute("aria-expanded", "false")
      assert.deepStrictEqual(play.root.emitted, [FabMenuEvents.Picked({ value: "list" })])
    })
  )

  it.effect("the parent hears the pick", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { initialOpen: true })
      yield* play.click(checklist)
      yield* play.expect(Locator.text("picked: list")).toExist()
    })
  )

  it.effect("the close button closes the menu", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { initialOpen: true })
      yield* play.expect(fab).toHaveAttribute("aria-expanded", "true")
      yield* play.click(fab)
      yield* play.expect(fab).toHaveAttribute("aria-expanded", "false")
      yield* play.expect(Locator.text("picked: none")).toExist()
    })
  )
})
