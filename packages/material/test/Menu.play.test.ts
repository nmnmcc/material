// Menus: roles, keyboard, selection and the classes of the look, for vertical
// and horizontal menus (https://m3.material.io/components/menus/specs,
// md.comp.menus.horizontal tokens).
import { assert, describe, it, layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, HtmlScene } from "effect/ui/html/testing"
import { DirectionProvider } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { acknowledgeRipples } from "../src/Testing.ts"
import {
  Menu,
  MenuDivider,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuScrollbar,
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

const FormatMessage = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  Picked: { value: Schema.String, checked: Schema.optional(Schema.Boolean) }
})

// A horizontal menu of icon-only items, one a checkbox, in either direction.
const Format = Html.component({
  name: "Format",
  props: Schema.Struct({ direction: Schema.Literals(["ltr", "rtl"]) }),
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.String, bold: Schema.Boolean }),
  message: FormatMessage
}).make({
  init: () => ({ open: false, picked: "", bold: true }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value, checked }) =>
      value === "bold" ? $.evolve({ picked: value, bold: checked === true }) : $.evolve({ picked: value })
  },
  view: (h, model) =>
    DirectionProvider(h, {
      props: { direction: h.props.direction },
      view: () =>
        h.div.attr("dir", h.props.direction).children(
          Menu(h, {
            props: {
              open: model.open,
              orientation: "horizontal",
              variant: "baseline",
              items: [
                { value: "bold", label: "Bold", checked: model.bold },
                { value: "italic", label: "Italic" },
                { value: "link", label: "Insert link" }
              ]
            },
            onEmit: {
              RequestedOpen: () => FormatMessage.RequestedMenu({ open: true }),
              RequestedClose: () => FormatMessage.RequestedMenu({ open: false }),
              Picked: ({ value, checked }) => FormatMessage.Picked({ value, checked }),
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Settled: () => undefined
            },
            view: (formatMenu) =>
              h.div(
                formatMenu.trigger({ element: h.button }).children("Format"),
                formatMenu.positioner(h.div).children(
                  formatMenu.popup(h.div.attr("aria-label", "Format")).children(
                    formatMenu.checkboxItem({
                      element: MenuItem(h, { label: "Bold", leadingIcon: "format_bold", iconOnly: true }),
                      value: "bold"
                    }),
                    formatMenu.item({
                      element: MenuItem(h, { label: "Italic", leadingIcon: "format_italic", iconOnly: true }),
                      value: "italic"
                    }),
                    formatMenu.separator(h.div),
                    formatMenu.item({
                      element: MenuItem(h, { label: "Insert link", leadingIcon: "link", iconOnly: true }),
                      value: "link"
                    })
                  )
                ),
                h.output.children(model.picked)
              )
          })
        )
    })
})

const format = HtmlLocator.role("button", { name: "Format" })
const bold = HtmlLocator.role("menuitemcheckbox", { name: "Bold" })
const italic = HtmlLocator.role("menuitem", { name: "Italic" })
const link = HtmlLocator.role("menuitem", { name: "Insert link" })

layer(TestHost.layer(), { buildPerTest: true })("Horizontal menu", (hosted) => {
  hosted.effect("is a horizontal menu, always Expressive, with an upright divider", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Format, { direction: "ltr" })
      yield* play.click(format)
      const popup = HtmlLocator.role("menu", { name: "Format" })
      yield* play.expect(popup).toHaveAttribute("aria-orientation", "horizontal")
      yield* play.expect(popup).toHaveAttribute("class", "md-menu md-menu--standard md-menu--horizontal")
      yield* play.expect(HtmlLocator.role("separator")).toHaveAttribute("aria-orientation", "vertical")
      yield* play.expect(bold).toHaveAttribute("class", "md-menu-item md-menu-item--icon-only")
      yield* play.expect(bold).toHaveAttribute("aria-checked", "true")
      yield* play.expect(bold).toHaveAttribute("data-checked", "")
    })
  )

  hosted.effect("names icon-only items by their hidden label", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Format, { direction: "ltr" })
      yield* play.click(format)
      yield* play.expect(link).toExist()
      yield* play.expect(Locator.className("md-visually-hidden")).toHaveCount(3)
      yield* play.expect(Locator.className("md-touch-target")).toHaveCount(3)
    })
  )

  hosted.effect("moves with Right and Left, and picks with Enter", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Format, { direction: "ltr" })
      yield* play.keydown(format, "ArrowDown")
      yield* play.expect(bold).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(bold, "ArrowRight")
      yield* play.expect(italic).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(italic, "ArrowDown")
      yield* play.expect(italic).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(italic, "ArrowRight")
      yield* play.expect(link).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(link, "ArrowLeft")
      yield* play.expect(italic).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(italic, "Home")
      yield* play.keydown(bold, "Enter")
      yield* play.expect(HtmlLocator.role("status")).toHaveText("bold")
    })
  )

  hosted.effect("mirrors Right and Left in right-to-left text", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Format, { direction: "rtl" })
      yield* play.keydown(format, "ArrowDown")
      yield* play.expect(bold).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(bold, "ArrowLeft")
      yield* play.expect(italic).toHaveAttribute("data-highlighted", "")
      yield* play.keydown(italic, "ArrowRight")
      yield* play.expect(bold).toHaveAttribute("data-highlighted", "")
    })
  )
})

describe("MenuScrollbar", () => {
  // The guidelines' Scrolling section: a scrolling menu shows a persistent
  // scrollbar. The mount measures in a browser, where the conformance spec
  // checks what it draws, on static menus and on the popup that `Menu`
  // mounts it on (inside the `Menu` component, out of a parent's Scene).
  it.effect("mounts on a static menu, beside its items' ripples", () =>
    Effect.gen(function* () {
      const Static = Html.component({ name: "Static", model: Schema.Null, message: Schema.Never }).make({
        init: () => null,
        update: ($) => $.model,
        view: (h) =>
          MenuSurface(h)
            .onMount(MenuScrollbar())
            .children(MenuItem(h, { label: "One" }), MenuItem(h, { label: "Two" }))
      })
      const s = acknowledgeRipples(yield* HtmlScene.make(Static, {}), 2)
      s.expectMount(Locator.className("md-menu"), MenuScrollbar())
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
      assert.deepStrictEqual(
        surfaceClasses({ orientation: "horizontal", color: "vibrant", variant: "baseline", density: -2 }).filter(
          Boolean
        ),
        ["md-menu", "md-menu--vibrant", "md-menu--horizontal"]
      )
    })
  )
})
