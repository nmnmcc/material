// Toolbar: ARIA toolbar, roving focus, toggles, FAB pairing, docked spacing and hiding.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Toolbar, ToolbarItem } from "../src/components/Toolbar/Toolbar.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ToggledBold: { selected: Schema.Boolean },
  ToggledView: { selected: Schema.Boolean },
  ClickedUndo: {},
  ClickedFab: {}
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ orientation: Schema.Literals(["horizontal", "vertical"]), expanded: Schema.Boolean }),
  model: Schema.Struct({ bold: Schema.Boolean, view: Schema.Boolean, undos: Schema.Finite, fabs: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ bold: false, view: true, undos: 0, fabs: 0 }),
  update: {
    ToggledBold: ($, { selected }) => $.evolve({ bold: () => selected }),
    ToggledView: ($, { selected }) => $.evolve({ view: () => selected }),
    ClickedUndo: ($) => $.evolve({ undos: (n) => n + 1 }),
    ClickedFab: ($) => $.evolve({ fabs: (n) => n + 1 })
  },
  view: (h, model) =>
    h.div(
      Toolbar(h, {
        label: "Formatting",
        orientation: h.props.orientation,
        items: [
          ToolbarItem.IconButton({ id: "undo", icon: "undo", label: "Undo", onPress: DemoMessage.ClickedUndo() }),
          ToolbarItem.ToggleIconButton({
            id: "bold",
            icon: "format_bold",
            label: "Bold",
            selected: model.bold,
            onToggle: (selected) => DemoMessage.ToggledBold({ selected })
          }),
          ToolbarItem.IconButton({ id: "redo", icon: "redo", label: "Redo", disabled: true }),
          ToolbarItem.ToggleButton({
            id: "view",
            label: "View",
            icon: "visibility",
            selected: model.view,
            onToggle: (selected) => DemoMessage.ToggledView({ selected })
          })
        ],
        fab: { icon: "add", label: "Add", onPress: DemoMessage.ClickedFab() },
        expanded: h.props.expanded
      }),
      h.output.children(`undo ${model.undos} fab ${model.fabs}`)
    )
})

const Docked = Html.component({
  name: "Docked",
  props: Schema.Struct({ hidden: Schema.Boolean }),
  model: Schema.Null,
  message: DemoMessage
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Toolbar(h, {
      label: "Reply actions",
      configuration: "docked",
      hidden: h.props.hidden,
      items: [
        ToolbarItem.IconButton({ id: "reply", icon: "reply", label: "Reply" }),
        ToolbarItem.IconButton({ id: "send", icon: "send", label: "Send", style: "filled", width: "wide" }),
        ToolbarItem.IconButton({ id: "forward", icon: "forward", label: "Forward" })
      ]
    })
})

const toolbar = HtmlLocator.role("toolbar", { name: "Formatting" })
const button = (name: string) => HtmlLocator.role("button", { name })

layer(TestHost.layer(), { buildPerTest: true })("Toolbar", (it) => {
  it.effect("is a labelled toolbar with one tab stop", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { orientation: "horizontal", expanded: true })
      yield* play.expect(toolbar).toHaveAttribute("aria-orientation", "horizontal")
      yield* play.expect(button("Undo")).toHaveAttribute("tabindex", "0")
      yield* play.expect(button("Bold")).toHaveAttribute("tabindex", "-1")
      yield* play.expect(button("Bold")).toHaveAttribute("aria-pressed", "false")
      yield* play.expect(button("View")).toHaveAttribute("aria-pressed", "true")
      // Disabled items stay focusable, as the APG toolbar recommends.
      yield* play.expect(button("Redo")).toHaveAttribute("aria-disabled", "true")
    })
  )

  it.effect("presses actions and toggles", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { orientation: "horizontal", expanded: true })
      yield* play.click(button("Undo"))
      yield* play.expect(Locator.text("undo 1 fab 0")).toExist()
      yield* play.click(button("Bold"))
      yield* play.expect(button("Bold")).toHaveAttribute("aria-pressed", "true")
      yield* play.click(button("View"))
      yield* play.expect(button("View")).toHaveAttribute("aria-pressed", "false")
      yield* play.click(button("Add"))
      yield* play.expect(Locator.text("undo 1 fab 1")).toExist()
    })
  )

  it.effect("moves focus with the arrow keys of its orientation", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { orientation: "horizontal", expanded: true })
      yield* play.focus(button("Undo"))
      yield* play.keydown(button("Undo"), "ArrowRight")
      yield* play.expect(button("Bold")).toBeFocused()
      yield* play.keydown(button("Bold"), "ArrowRight")
      yield* play.expect(button("Redo")).toBeFocused()
      yield* play.keydown(button("Redo"), "End")
      yield* play.expect(button("View")).toBeFocused()
      yield* play.expect(button("View")).toHaveAttribute("tabindex", "0")
      yield* play.keydown(button("View"), "Home")
      yield* play.expect(button("Undo")).toBeFocused()
    })
  )

  it.effect("a vertical toolbar uses up and down", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { orientation: "vertical", expanded: true })
      yield* play.expect(toolbar).toHaveAttribute("aria-orientation", "vertical")
      yield* play.focus(button("Undo"))
      yield* play.keydown(button("Undo"), "ArrowDown")
      yield* play.expect(button("Bold")).toBeFocused()
    })
  )

  it.effect("a collapsed toolbar leaves only its FAB reachable", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { orientation: "horizontal", expanded: false })
      yield* play.expect(Locator.className("md-toolbar-frame__collapsible")).toHaveAttribute("inert", "")
      yield* play.expect(button("Add")).toExist()
    })
  )

  it.effect("draws the FAB in the toolbar's scheme", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { orientation: "horizontal", expanded: true })
      yield* play.expect(button("Add")).toHaveAttribute("class", /md-toolbar-fab--standard/)
    })
  )

  it.effect("spreads docked items with hidden spacers, and can hide", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Docked, { hidden: false })
      yield* play.expect(Locator.className("md-toolbar__spacer")).toHaveCount(2)
      yield* play.expect(button("Send")).toHaveAttribute("class", /md-toolbar-button--filled/)
      yield* play.expect(button("Send")).toHaveAttribute("class", /md-toolbar-button--wide/)
      const hidden = yield* HtmlPlay.make(Docked, { hidden: true })
      yield* hidden.expect(Locator.className("md-toolbar-frame")).toHaveAttribute("data-hidden", "")
      yield* hidden.expect(Locator.className("md-toolbar-frame")).toHaveAttribute("inert", "")
    })
  )
})
