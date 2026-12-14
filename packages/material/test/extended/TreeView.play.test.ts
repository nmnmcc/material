// Tree views as a user meets them: the named tree and its items, opening and
// closing, acting, selecting and checking, and the keys of the WAI-ARIA tree
// view pattern. Behaviour from spec/extended/tree-view/accessibility.md.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { TreeView, type TreeItem } from "../../src/extended/components/TreeView/TreeView.ts"

const items: ReadonlyArray<TreeItem> = [
  {
    id: "fruit",
    label: "Fruit",
    children: [
      { id: "apple", label: "Apple" },
      { id: "banana", label: "Banana" },
      { id: "cherry", label: "Cherry", disabled: true }
    ]
  },
  {
    id: "vegetables",
    label: "Vegetables",
    children: [
      { id: "beans", label: "Beans" },
      { id: "carrot", label: "Carrot" }
    ]
  },
  { id: "later", label: "Later", expandable: true, loading: true },
  { id: "bread", label: "Bread" }
]

const Message = UiSchema.TaggedEnum({
  Activated: { id: Schema.String },
  Selected: { ids: Schema.Array(Schema.String) },
  Checked: { ids: Schema.Array(Schema.String) }
})

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({
    activated: Schema.String,
    selected: Schema.Array(Schema.String),
    checked: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ activated: "", selected: [], checked: [] }),
  update: {
    Activated: ($, { id }) => $.evolve({ activated: () => id }),
    Selected: ($, { ids }) => $.evolve({ selected: () => ids }),
    Checked: ($, { ids }) => $.evolve({ checked: () => ids })
  },
  view: (h, model) =>
    h.div(
      h.p.attr("data-test", "activated").children(model.activated),
      TreeView(h, {
        key: "act",
        label: "Groceries",
        items,
        initialExpanded: ["fruit"],
        onActivate: (id) => Message.Activated({ id })
      }),
      TreeView(h, {
        key: "single",
        label: "Single",
        items,
        initialExpanded: ["fruit"],
        selection: "single",
        selected: model.selected,
        onSelect: (ids) => Message.Selected({ ids })
      }),
      TreeView(h, {
        key: "multiple",
        label: "Multiple",
        items,
        initialExpanded: ["fruit", "vegetables"],
        selection: "multiple",
        selected: model.checked,
        onSelect: (ids) => Message.Checked({ ids })
      })
    )
})

const tree = (name: string) => HtmlLocator.role("tree", { name })
const item = (name: string, root = "Groceries") =>
  HtmlLocator.role("treeitem", { name }).pipe(Locator.inside(tree(root)))
// A press on an item away from its expand icon: on its label.
const row = (name: string, root = "Groceries") =>
  Locator.className("md-tree-view__label").pipe(Locator.and(Locator.text(name)), Locator.inside(tree(root)))
const multi = (name: string) => item(name, "Multiple")
const expand = (name: string, root = "Groceries") =>
  Locator.className("md-tree-view__expand").pipe(Locator.inside(item(name, root)))

layer(TestHost.layer(), { buildPerTest: true })("TreeView", (it) => {
  it.effect("names the tree and each item by its label alone, with its level and place", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(tree("Groceries")).toExist()
      yield* play.expect(item("Fruit")).toHaveAttributes({
        "aria-level": "1",
        "aria-posinset": "1",
        "aria-setsize": "4",
        "aria-expanded": "true"
      })
      yield* play
        .expect(item("Banana"))
        .toHaveAttributes({ "aria-level": "2", "aria-posinset": "2", "aria-setsize": "3" })
      yield* play.expect(item("Bread")).toHaveAttribute("aria-expanded", false)
      yield* play.expect(item("Cherry")).toHaveAttribute("aria-disabled", "true")
      // One tab stop: the first item.
      yield* play.expect(item("Fruit")).toHaveAttribute("tabindex", "0")
      yield* play.expect(item("Apple")).toHaveAttribute("tabindex", "-1")
    })
  )

  it.effect("opens and closes a parent from its expand icon, and acts on a leaf", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.click(expand("Vegetables"))
      yield* play.expect(item("Vegetables")).toHaveAttribute("aria-expanded", "true")
      yield* play.expect(item("Carrot")).toExist()
      yield* play.click(expand("Vegetables"))
      yield* play.expect(item("Vegetables")).toHaveAttribute("aria-expanded", "false")
      // In a tree whose items act, a press on a parent opens or closes it too.
      yield* play.click(row("Fruit"))
      yield* play.expect(item("Fruit")).toHaveAttribute("aria-expanded", "false")
      yield* play.click(row("Bread"))
      yield* play.expect(Locator.attr("data-test", "activated")).toHaveText("bread")
    })
  )

  it.effect("selects one item on a press, never on focus", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(item("Banana", "Single")).toHaveAttribute("aria-selected", "false")
      yield* play.click(row("Banana", "Single"))
      yield* play.expect(item("Banana", "Single")).toHaveAttribute("aria-selected", "true")
      yield* play.expect(item("Banana", "Single")).toHaveAttribute("tabindex", "0")
      yield* play.press("ArrowDown")
      yield* play.expect(item("Cherry", "Single")).toBeFocused()
      yield* play.expect(item("Banana", "Single")).toHaveAttribute("aria-selected", "true")
      // A disabled item takes focus but not a press.
      yield* play.press("Enter")
      yield* play.expect(item("Banana", "Single")).toHaveAttribute("aria-selected", "true")
      yield* play.press("ArrowUp")
      yield* play.press("ArrowUp")
      yield* play.press(" ")
      yield* play.expect(item("Apple", "Single")).toHaveAttribute("aria-selected", "true")
    })
  )

  it.effect("checks a parent and everything under it, and shows mixed above a partial check", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(tree("Multiple")).toHaveAttribute("aria-multiselectable", "true")
      yield* play.click(row("Vegetables", "Multiple"))
      yield* play.expect(multi("Vegetables")).toHaveAttribute("aria-checked", "true")
      yield* play.expect(multi("Beans")).toHaveAttribute("aria-checked", "true")
      yield* play.expect(multi("Carrot")).toHaveAttribute("aria-checked", "true")
      yield* play.click(row("Carrot", "Multiple"))
      yield* play.expect(multi("Vegetables")).toHaveAttribute("aria-checked", "mixed")
      yield* play.click(row("Carrot", "Multiple"))
      yield* play.expect(multi("Vegetables")).toHaveAttribute("aria-checked", "true")
      // Checking doesn't open or close a parent.
      yield* play.expect(multi("Vegetables")).toHaveAttribute("aria-expanded", "true")
    })
  )

  it.effect("moves through the tree with the arrows, Home, End, * and typed letters", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.focus(item("Fruit"))
      yield* play.press("ArrowDown")
      yield* play.expect(item("Apple")).toBeFocused()
      // Left on a child goes to its parent; on an open parent, closes it.
      yield* play.press("ArrowLeft")
      yield* play.expect(item("Fruit")).toBeFocused()
      yield* play.press("ArrowLeft")
      yield* play.expect(item("Fruit")).toHaveAttribute("aria-expanded", "false")
      // Right opens a closed parent, then moves to its first child.
      yield* play.press("ArrowRight")
      yield* play.expect(item("Fruit")).toHaveAttribute("aria-expanded", "true")
      yield* play.press("ArrowRight")
      yield* play.expect(item("Apple")).toBeFocused()
      yield* play.press("End")
      yield* play.expect(item("Bread")).toBeFocused()
      yield* play.press("ArrowDown")
      yield* play.expect(item("Bread")).toBeFocused()
      yield* play.press("Home")
      yield* play.expect(item("Fruit")).toBeFocused()
      yield* play.press("*")
      yield* play.expect(item("Vegetables")).toHaveAttribute("aria-expanded", "true")
      yield* play.expect(item("Later")).toHaveAttribute("aria-expanded", "true")
      yield* play.press("c")
      yield* play.expect(item("Carrot")).toBeFocused()
      yield* play.press("Enter")
      yield* play.expect(Locator.attr("data-test", "activated")).toHaveText("carrot")
    })
  )

  it.effect("marks a group whose children are loading as busy, with a loading item", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.click(expand("Later"))
      yield* play
        .expect(
          HtmlLocator.role("group").pipe(Locator.inside(item("Later")), Locator.and(Locator.attr("aria-busy", "true")))
        )
        .toExist()
      yield* play.expect(Locator.text("Loading").pipe(Locator.inside(item("Later")))).toExist()
    })
  )
})
