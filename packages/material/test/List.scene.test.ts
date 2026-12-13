// List: roles, keys, selection, accordion, swipe and reordering.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import {
  linesOf,
  List,
  ListIcon,
  ListItem,
  ListItemButton,
  ListItemLabel,
  ListItemLink,
  ListItemMultiAction,
  ListMonogram
} from "../src/components/List/List.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const DemoMessage = UiSchema.TaggedEnum({ OpenedWifi: {}, ToggledSync: { on: Schema.Boolean } })

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ opened: Schema.Finite, sync: Schema.Boolean }),
  message: DemoMessage
}).make({
  init: () => ({ opened: 0, sync: false }),
  update: {
    OpenedWifi: ($) => $.evolve({ opened: (n) => n + 1 }),
    ToggledSync: ($, { on }) => $.evolve({ sync: () => on })
  },
  view: (h, model) =>
    h.div(
      List(h, { label: "Settings", style: "baseline", density: -2, dividers: true })
        .attr("data-testid", "list")
        .children(
          ListItem(h, {
            headline: "Static",
            overline: "Overline",
            supportingText: "Supporting",
            leading: [ListMonogram(h, { initial: "A" })],
            trailingText: "100+",
            selected: true
          }).attr("data-testid", "static"),
          ListItemButton(h, {
            headline: "Wi-Fi",
            supportingText: "Home",
            leading: [ListIcon(h, "wifi")],
            onPress: DemoMessage.OpenedWifi()
          }),
          ListItemButton(h, { headline: "Disabled", disabled: true }),
          ListItemLink(h, { headline: "Lists", href: "/lists", current: true }),
          ListItemLink(h, { headline: "Gone", href: "/gone", disabled: true }),
          ListItemLabel(h, {
            headline: "Sync",
            trailing: [
              h.input
                .attrs({ type: "checkbox" })
                .prop("checked", model.sync)
                .on("change", ({ checked }) => DemoMessage.ToggledSync({ on: checked }))
            ]
          })
        ),
      h.output.children(`opened: ${model.opened}`)
    )
})

describe("List", () => {
  it("derives a row's lines from its content", () => {
    assert.strictEqual(linesOf({}), 1)
    assert.strictEqual(linesOf({ supportingText: "a" }), 2)
    assert.strictEqual(linesOf({ overline: "a" }), 2)
    assert.strictEqual(linesOf({ overline: "a", supportingText: "b" }), 3)
    assert.strictEqual(linesOf({ supportingText: "a", lines: 3 }), 3)
  })

  it.effect("is a named list of rows, with the style, density and dividers as classes", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, {}), 5)
      s.expect(HtmlLocator.role("list", { name: "Settings" }))
        .toExist()
        .expect(Locator.testId("list"))
        .toHaveAttribute("class", /md-list--baseline/)
        .expect(Locator.testId("list"))
        .toHaveAttribute("class", /md-list--density-2/)
        .expect(Locator.testId("list"))
        .toHaveAttribute("class", /md-list--dividers/)
        .expect(HtmlLocator.role("listitem"))
        .toHaveCount(6)
        .expect(Locator.testId("static"))
        .toHaveAttribute("class", /md-list-item--lines-3/)
        .expect(Locator.testId("static"))
        .toHaveAttribute("data-selected", "")
        .expect(Locator.inside(Locator.testId("static"), Locator.className("md-list-item__trailing-text")))
        .toHaveText("100+")
    })
  )

  it.effect("a button row sends its message; a disabled one is disabled", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, {}), 5)
      s.click(HtmlLocator.role("button", { name: /Wi-Fi/ }))
        .expect(Locator.text("opened: 1"))
        .toExist()
        .expect(HtmlLocator.role("button", { name: /Disabled/ }))
        .toBeDisabled()
    })
  )

  it.effect("a link row marks the current page; a disabled one has no href", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, {}), 5)
      s.expect(HtmlLocator.role("link", { name: /Lists/ }))
        .toHaveAttribute("aria-current", "page")
        .expect(HtmlLocator.role("link", { name: /Lists/ }))
        .toHaveAttribute("data-selected", "")
        .expect(HtmlLocator.role("link", { name: /Gone/ }))
        .toHaveAttribute("aria-disabled", "true")
        .expect(Locator.and(HtmlLocator.role("link", { name: /Gone/ }), Locator.attr("href")))
        .toHaveCount(0)
    })
  )

  it.effect("a label row names the control it holds", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, {}), 5)
      s.expect(HtmlLocator.role("checkbox", { name: "Sync" })).toExist()
    })
  )
})

const RowsMessage = UiSchema.TaggedEnum({
  Pressed: { id: Schema.String }
})

const Rows = Html.component({
  name: "Rows",
  model: Schema.Struct({ last: Schema.String }),
  message: RowsMessage
}).make({
  init: () => ({ last: "" }),
  update: {
    Pressed: ($, { id }) => $.evolve({ last: () => id })
  },
  view: (h, model) =>
    h.div(
      List(h).children(
        ListItemMultiAction(h, {
          headline: "Focus",
          onPress: RowsMessage.Pressed({ id: "open" }),
          trailing: [h.button.on("click", RowsMessage.Pressed({ id: "more" })).children("More")]
        })
      ),
      h.output.children(`last: ${model.last}`)
    )
})

describe("List rows", () => {
  it.effect("a multi-action row has a named primary action beside its other actions", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Rows, {}), 1)
      s.click(HtmlLocator.role("button", { name: "Focus" }))
        .expect(Locator.text("last: open"))
        .toExist()
        .click(HtmlLocator.role("button", { name: "More" }))
        .expect(Locator.text("last: more"))
        .toExist()
    })
  )
})
