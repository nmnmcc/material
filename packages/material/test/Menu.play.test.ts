// Menus: roles, keyboard, selection and the classes of the look.
import { assert, describe, it, layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, HtmlScene } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { acknowledgeRipples } from "../src/Testing.ts"
import {
  Menu,
  MenuDivider,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSurface,
  surfaceClasses
} from "../src/components/Menu/Menu.ts"

const HarnessMessage = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  Picked: { value: Schema.String }
})

const Harness = Html.component({
  name: "Harness",
  props: Schema.Struct({ color: Schema.Literals(["standard", "vibrant"]) }),
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.String, sort: Schema.String }),
  message: HarnessMessage
}).make({
  init: () => ({ open: false, picked: "", sort: "name" }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) =>
      value === "name" || value === "date" ? $.evolve({ picked: value, sort: value }) : $.evolve({ picked: value })
  },
  view: (h, model) =>
    h.div(
      Menu(h, {
        props: {
          open: model.open,
          color: h.props.color,
          items: [
            { value: "copy", label: "Copy" },
            { value: "paste", label: "Paste", disabled: true },
            { value: "name", label: "Name", checked: model.sort === "name" },
            { value: "date", label: "Date", checked: model.sort === "date" }
          ]
        },
        onEmit: {
          RequestedOpen: () => HarnessMessage.RequestedMenu({ open: true }),
          RequestedClose: () => HarnessMessage.RequestedMenu({ open: false }),
          Picked: ({ value }) => HarnessMessage.Picked({ value }),
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined
        },
        view: (menu) =>
          h.div(
            menu.trigger({ element: h.button }).children("Edit"),
            menu.positioner(h.div).children(
              menu.popup(h.div.attr("aria-label", "Edit")).children(
                menu.group({ element: MenuGroup(h), group: "edit" }).children(
                  menu.item({
                    element: MenuItem(h, { label: "Copy", leadingIcon: "content_copy", trailingText: "⌘C" }),
                    value: "copy"
                  }),
                  menu.item({
                    element: MenuItem(h, { label: "Paste", leadingIcon: "content_paste" }),
                    value: "paste"
                  })
                ),
                menu.group({ element: MenuGroup(h), group: "sort" }).children(
                  menu.groupLabel({ element: MenuGroupLabel(h, "Sort by"), group: "sort" }),
                  menu.radioGroup(h.div).children(
                    menu.radioItem({
                      element: MenuItem(h, { label: "Name" }),
                      value: "name",
                      closeOnClick: true
                    }),
                    menu.radioItem({
                      element: MenuItem(h, { label: "Date" }),
                      value: "date",
                      closeOnClick: true
                    })
                  )
                )
              )
            ),
            h.output.children(model.picked)
          )
      })
    )
})

const trigger = HtmlLocator.role("button", { name: "Edit" })
const menu = HtmlLocator.role("menu", { name: "Edit" })
const copy = HtmlLocator.role("menuitem", { name: /Copy/ })

layer(TestHost.layer(), { buildPerTest: true })("Menu", (hosted) => {
  hosted.effect("opens from its trigger with the Material classes", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, { color: "vibrant" })
      yield* play.click(trigger)
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true")
      yield* play.expect(menu).toHaveAttribute("class", /md-menu md-menu--vibrant/)
      yield* play.expect(Locator.className("md-menu-positioner")).toHaveCount(1)
      yield* play.expect(HtmlLocator.role("group", { name: "Sort by" })).toHaveAttribute("class", "md-menu__group")
      yield* play.expect(copy).toHaveAttribute("class", "md-menu-item")
    })
  )

  hosted.effect("keeps the kit's roles and states on Material items", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, { color: "standard" })
      yield* play.click(trigger)
      yield* play.expect(HtmlLocator.role("menuitem", { name: /Paste/ })).toHaveAttribute("aria-disabled", "true")
      yield* play.expect(HtmlLocator.role("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "true")
      yield* play.expect(HtmlLocator.role("menuitemradio", { name: "Name" })).toHaveAttribute("data-checked", "")
      yield* play.expect(HtmlLocator.role("menuitemradio", { name: "Date" })).toHaveAttribute("data-unchecked", "")
    })
  )

  hosted.effect("moves with the arrow keys, and picks with Enter", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, { color: "standard" })
      yield* play.keydown(trigger, "ArrowDown")
      yield* play.expect(menu).toExist()
      yield* play.expect(copy).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(copy, "End")
      const date = HtmlLocator.role("menuitemradio", { name: "Date" })
      yield* play.expect(date).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(date, "ArrowUp")
      yield* play.expect(HtmlLocator.role("menuitemradio", { name: "Name" })).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(HtmlLocator.role("menuitemradio", { name: "Name" }), "ArrowDown")
      yield* play.keydown(date, "Enter")
      yield* play.expect(HtmlLocator.role("status")).toHaveText("date")
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false")
    })
  )

  hosted.effect("picks with a click", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, { color: "standard" })
      yield* play.click(trigger)
      yield* play.click(copy)
      yield* play.expect(HtmlLocator.role("status")).toHaveText("copy")
    })
  )
})

describe("MenuItem", () => {
  const Preview = Html.component({ name: "Preview", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      MenuSurface(h, { variant: "baseline", density: -2 }).children(
        MenuItem(h, {
          label: "Inbox",
          supportingText: "3 new",
          leadingIcon: "inbox",
          badge: "3",
          trailingText: "⌘I",
          trailingIcon: "arrow_right"
        }),
        MenuDivider(h),
        MenuItem(h, { label: "Indented", indent: true })
      )
  })

  it.effect("draws its parts in order, icons hidden from assistive technology", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Preview, {})
      acknowledgeRipples(s, 2)
      s.expect(Locator.className("md-menu--baseline"))
        .toHaveAttribute("class", "md-menu md-menu--baseline md-menu--density-2")
        .expect(Locator.className("md-menu-item__label"))
        .toHaveCount(2)
        .expect(Locator.className("md-menu-item__supporting-text"))
        .toHaveText("3 new")
        .expect(Locator.className("md-menu-item__badge"))
        .toHaveText("3")
        .expect(Locator.className("md-menu-item__trailing-text"))
        .toHaveText("⌘I")
        .expect(Locator.className("md-menu-item__indent"))
        .toHaveAttribute("aria-hidden", "true")
        .expect(HtmlLocator.role("separator"))
        .toHaveCount(1)
      assert.deepStrictEqual(surfaceClasses({}).filter(Boolean), ["md-menu", "md-menu--standard"])
    })
  )
})
