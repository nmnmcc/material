import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import {
  Menu,
  type MenuColor,
  MenuDivider,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSurface
} from "@nmnmcc/material/Menu"
import { TextField } from "@nmnmcc/material/TextField"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const MenusDemoMessage = UiSchema.TaggedEnum({
  RequestedMenu: { menu: Schema.String, open: Schema.Boolean },
  PickedItem: { menu: Schema.String, value: Schema.String, checked: Schema.optional(Schema.Boolean) }
})

const Open = Schema.Struct({
  edit: Schema.Boolean,
  share: Schema.Boolean,
  vibrant: Schema.Boolean,
  baseline: Schema.Boolean,
  context: Schema.Boolean,
  select: Schema.Boolean
})

type MenuName = keyof typeof Open.Type

const quiet = {
  Highlighted: () => undefined,
  RequestedQuery: () => undefined,
  Settled: () => undefined
}

const handlers = (menu: MenuName) => ({
  ...quiet,
  RequestedOpen: () => MenusDemoMessage.RequestedMenu({ menu, open: true }),
  RequestedClose: () => MenusDemoMessage.RequestedMenu({ menu, open: false }),
  Picked: ({ value, checked }: { readonly value: string; readonly checked?: boolean | undefined }) =>
    MenusDemoMessage.PickedItem({ menu, value, checked })
})

const sortOptions = [
  { value: "name", label: "Name" },
  { value: "date", label: "Date modified" },
  { value: "size", label: "Size" }
]

const fruits = ["Apple", "Banana", "Cherry", "Grape", "Mango"]

// ---------- Static previews ----------

const sampleItems = <M>(h: Html.H<M>, count: number) =>
  Array.from({ length: count }, (_, i) =>
    MenuItem(h, { label: `Menu item ${i + 1}`, leadingIcon: "stars", trailingIcon: "arrow_right" })
  )

const expressivePreview = <M>(h: Html.H<M>, color: MenuColor, groups: number) =>
  groups === 1
    ? MenuSurface(h, { color }).attr("data-demo", `menu-${color}-1`).children(sampleItems(h, 6))
    : MenuSurface(h, { color })
        .attr("data-demo", `menu-${color}-${groups}`)
        .children(
          Array.from({ length: groups }, (_, g) =>
            MenuGroup(h).children(g === 1 ? MenuGroupLabel(h, "Section label") : null, sampleItems(h, g === 1 ? 2 : 3))
          )
        )

const baselinePreview = <M>(h: Html.H<M>, density: 0 | -1 | -2 | -3) =>
  MenuSurface(h, { variant: "baseline", density })
    .attr("data-demo", `menu-baseline-${-density}`)
    .children(
      MenuItem(h, { label: "Cut", leadingIcon: "content_cut", trailingText: "⌘X" }),
      MenuItem(h, { label: "Copy", leadingIcon: "content_copy", trailingText: "⌘C" }),
      MenuItem(h, { label: "Paste", leadingIcon: "content_paste", trailingText: "⌘V" }).attr("data-checked", ""),
      MenuDivider(h),
      MenuItem(h, { label: "Share", leadingIcon: "share", trailingIcon: "arrow_right" }),
      MenuItem(h, { label: "Delete", leadingIcon: "delete" }).attrs({ "data-disabled": "", "aria-disabled": "true" })
    )

const statesPreview = <M>(h: Html.H<M>, color: MenuColor) =>
  MenuSurface(h, { color })
    .attr("data-demo", `menu-${color}-states`)
    .children(
      MenuItem(h, { label: "Enabled", leadingIcon: "stars", trailingText: "⌘C" }).attr(
        "data-demo",
        `item-${color}-enabled`
      ),
      MenuItem(h, { label: "Hovered", leadingIcon: "stars" }).attr("data-highlighted", ""),
      MenuItem(h, { label: "Selected", leadingIcon: "check", trailingText: "⌘S" }).attrs({
        "data-checked": "",
        "data-demo": `item-${color}-selected`
      }),
      MenuItem(h, { label: "Disabled", leadingIcon: "stars" }).attrs({
        "data-disabled": "",
        "aria-disabled": "true",
        "data-demo": `item-${color}-disabled`
      }),
      MenuItem(h, { label: "Supporting text", supportingText: "A second line", leadingIcon: "stars" }),
      MenuItem(h, { label: "Inbox", leadingIcon: "inbox", badge: "3" }).attr("data-demo", `item-${color}-badge`),
      MenuItem(h, { label: "Indented", indent: true, trailingIcon: "arrow_right" })
    )

// ---------- Demo-only styles ----------

const contextAreaStyle = {
  display: "grid",
  placeItems: "center",
  width: "360px",
  height: "160px",
  borderRadius: "var(--md-sys-shape-corner-medium)",
  border: "1px dashed var(--md-sys-color-outline)",
  color: "var(--md-sys-color-on-surface-variant)"
}

// ---------- The page ----------

export const MenusDemo = Html.component({
  name: "MenusDemo",
  model: Schema.Struct({
    open: Open,
    wrap: Schema.Boolean,
    sort: Schema.String,
    fruit: Schema.String,
    picked: Schema.String
  }),
  message: MenusDemoMessage
}).make({
  init: () => ({
    open: { edit: false, share: false, vibrant: false, baseline: false, context: false, select: false },
    wrap: true,
    sort: "name",
    fruit: "Apple",
    picked: "Nothing yet"
  }),
  update: {
    RequestedMenu: ($, { menu, open }) =>
      $.evolve({ open: (all) => ({ ...all, [menu]: open, ...(menu === "edit" && !open ? { share: false } : {}) }) }),
    PickedItem: ($, { menu, value, checked }) => {
      const picked = `${menu}: ${value}`
      if (value === "wrap") return $.evolve({ wrap: checked === true, picked })
      if (menu === "vibrant") return $.evolve({ sort: value, picked })
      if (menu === "select") return $.evolve({ fruit: value, picked })
      return $.evolve({ picked })
    }
  },
  view: (h, model) =>
    DemoPage(h, { title: "Menus" }).children(
      DemoSection(h, {
        title: "Expressive · standard",
        children: [1, 2, 3].map((groups) => expressivePreview(h, "standard", groups))
      }),
      DemoSection(h, {
        title: "Expressive · vibrant",
        children: [1, 2, 3].map((groups) => expressivePreview(h, "vibrant", groups))
      }),
      DemoSection(h, {
        title: "Item states",
        children: [statesPreview(h, "standard"), statesPreview(h, "vibrant")]
      }),
      DemoSection(h, {
        title: "Baseline · density 0 to -3",
        children: ([0, -1, -2, -3] as const).map((density) => baselinePreview(h, density))
      }),
      DemoSection(h, {
        title: "Anchored menus",
        children: [
          // An edit menu with shortcuts, a checkbox item and a submenu.
          Menu(h, {
            key: "edit",
            props: {
              open: model.open.edit,
              items: [
                { value: "undo", label: "Undo" },
                { value: "redo", label: "Redo", disabled: true },
                { value: "cut", label: "Cut" },
                { value: "copy", label: "Copy" },
                { value: "paste", label: "Paste" },
                { value: "wrap", label: "Wrap lines", checked: model.wrap },
                { value: "share", label: "Share" }
              ]
            },
            onEmit: handlers("edit"),
            view: (editMenu) =>
              h.div
                .style({ display: "inline-flex" })
                .attr("data-demo", "edit-anchor")
                .children(
                  editMenu.trigger({
                    element: Button(h, { label: "Edit", icon: "edit", color: "tonal" }).attr(
                      "data-demo",
                      "edit-trigger"
                    )
                  }),
                  editMenu.positioner(h.div).children(
                    editMenu.popup(h.div.attrs({ "aria-label": "Edit", "data-demo": "edit-menu" })).children(
                      editMenu.item({
                        element: MenuItem(h, { label: "Undo", leadingIcon: "undo", trailingText: "⌘Z" }),
                        value: "undo"
                      }),
                      editMenu.item({
                        element: MenuItem(h, { label: "Redo", leadingIcon: "redo", trailingText: "⇧⌘Z" }),
                        value: "redo"
                      }),
                      editMenu.separator(h.div),
                      editMenu.item({
                        element: MenuItem(h, { label: "Cut", leadingIcon: "content_cut", trailingText: "⌘X" }),
                        value: "cut"
                      }),
                      editMenu.item({
                        element: MenuItem(h, { label: "Copy", leadingIcon: "content_copy", trailingText: "⌘C" }),
                        value: "copy"
                      }),
                      editMenu.item({
                        element: MenuItem(h, { label: "Paste", leadingIcon: "content_paste", trailingText: "⌘V" }),
                        value: "paste"
                      }),
                      editMenu.separator(h.div),
                      editMenu.checkboxItem({
                        element: MenuItem(h, {
                          label: "Wrap lines",
                          leadingIcon: model.wrap ? "check" : undefined,
                          indent: !model.wrap
                        }),
                        value: "wrap"
                      }),
                      Menu(h, {
                        key: "share",
                        props: {
                          open: model.open.share,
                          parentItem: "share",
                          items: [
                            { value: "email", label: "Email" },
                            { value: "message", label: "Message" },
                            { value: "link", label: "Copy link" }
                          ]
                        },
                        onEmit: handlers("share"),
                        view: (shareMenu) =>
                          h.div.style({ display: "contents" }).children(
                            editMenu.item({
                              element: shareMenu.submenuTrigger(
                                MenuItem(h, { label: "Share", leadingIcon: "share", trailingIcon: "arrow_right" })
                              ),
                              value: "share"
                            }),
                            shareMenu.positioner(h.div).children(
                              shareMenu
                                .popup(h.div.attrs({ "aria-label": "Share", "data-demo": "share-menu" }))
                                .children(
                                  shareMenu.item({
                                    element: MenuItem(h, { label: "Email", leadingIcon: "mail" }),
                                    value: "email"
                                  }),
                                  shareMenu.item({
                                    element: MenuItem(h, { label: "Message", leadingIcon: "chat" }),
                                    value: "message"
                                  }),
                                  shareMenu.item({
                                    element: MenuItem(h, { label: "Copy link", leadingIcon: "link" }),
                                    value: "link"
                                  })
                                )
                            )
                          )
                      })
                    )
                  )
                )
          }),
          // A vibrant menu with sections, a section label and single selection.
          Menu(h, {
            key: "vibrant",
            props: {
              open: model.open.vibrant,
              color: "vibrant",
              items: [
                ...sortOptions.map((option) => ({ ...option, checked: model.sort === option.value })),
                { value: "settings", label: "View settings" },
                { value: "help", label: "Help" }
              ]
            },
            onEmit: handlers("vibrant"),
            view: (sortMenu) =>
              h.div.style({ display: "inline-flex" }).children(
                sortMenu.trigger({
                  element: Button(h, { label: "Sort", icon: "sort", color: "filled" }).attr(
                    "data-demo",
                    "vibrant-trigger"
                  )
                }),
                sortMenu.positioner(h.div).children(
                  sortMenu.popup(h.div.attrs({ "aria-label": "Sort", "data-demo": "vibrant-menu" })).children(
                    sortMenu.group({ element: MenuGroup(h), group: "sort" }).children(
                      sortMenu.groupLabel({ element: MenuGroupLabel(h, "Sort by"), group: "sort" }),
                      sortMenu.radioGroup(h.div).children(
                        sortOptions.map((option) =>
                          sortMenu.radioItem({
                            element: MenuItem(h, {
                              label: option.label,
                              leadingIcon: model.sort === option.value ? "check" : undefined,
                              indent: model.sort !== option.value
                            }),
                            value: option.value,
                            closeOnClick: true
                          })
                        )
                      )
                    ),
                    sortMenu.group({ element: MenuGroup(h), group: "more" }).children(
                      sortMenu.item({
                        element: MenuItem(h, { label: "View settings", leadingIcon: "settings" }),
                        value: "settings"
                      }),
                      sortMenu.item({
                        element: MenuItem(h, { label: "Help", leadingIcon: "help", trailingIcon: "open_in_new" }),
                        value: "help"
                      })
                    )
                  )
                )
              )
          }),
          // The baseline menu.
          Menu(h, {
            key: "baseline",
            props: {
              open: model.open.baseline,
              variant: "baseline",
              items: [
                { value: "refresh", label: "Refresh" },
                { value: "settings", label: "Settings" },
                { value: "feedback", label: "Send feedback" },
                { value: "help", label: "Help" }
              ]
            },
            onEmit: handlers("baseline"),
            view: (baselineMenu) =>
              h.div.style({ display: "inline-flex" }).children(
                baselineMenu.trigger({ element: Button(h, { label: "Baseline", color: "outlined" }) }),
                baselineMenu.positioner(h.div).children(
                  baselineMenu.popup(h.div.attrs({ "aria-label": "More", "data-demo": "baseline-menu" })).children(
                    baselineMenu.item({
                      element: MenuItem(h, { label: "Refresh", leadingIcon: "refresh" }),
                      value: "refresh"
                    }),
                    baselineMenu.item({
                      element: MenuItem(h, { label: "Settings", leadingIcon: "settings" }),
                      value: "settings"
                    }),
                    baselineMenu.separator(h.div),
                    baselineMenu.item({
                      element: MenuItem(h, { label: "Send feedback", leadingIcon: "feedback" }),
                      value: "feedback"
                    }),
                    baselineMenu.item({
                      element: MenuItem(h, { label: "Help", leadingIcon: "help" }),
                      value: "help"
                    })
                  )
                )
              )
          }),
          // A menu used as a select, at least as wide as its anchor.
          Menu(h, {
            key: "select",
            props: {
              open: model.open.select,
              matchAnchorWidth: true,
              items: fruits.map((fruit) => ({ value: fruit, label: fruit, checked: model.fruit === fruit }))
            },
            onEmit: handlers("select"),
            view: (selectMenu) =>
              // An exposed dropdown: the trigger covers a read-only text field, so the menu takes its box.
              h.div.style({ display: "inline-grid" }).children(
                h.div
                  .attr("inert", "")
                  .style({ gridArea: "1 / 1" })
                  .children(
                    TextField(h, {
                      key: "fruit",
                      style: "outlined",
                      label: "Fruit",
                      value: model.fruit,
                      readOnly: true,
                      trailing: "arrow_drop_down"
                    })
                  ),
                selectMenu.trigger({
                  element: h.button
                    .class("md-focus-ring")
                    .attr("data-demo", "select-trigger")
                    .attr("aria-label", `Fruit: ${model.fruit}`)
                    .style({
                      gridArea: "1 / 1",
                      height: "56px",
                      padding: "0",
                      border: "0",
                      borderRadius: "var(--md-sys-shape-corner-extra-small)",
                      background: "none",
                      cursor: "pointer"
                    })
                }),
                selectMenu.positioner(h.div).children(
                  selectMenu.popup(h.div.attrs({ "aria-label": "Fruit", "data-demo": "select-menu" })).children(
                    selectMenu.radioGroup(h.div).children(
                      fruits.map((fruit) =>
                        selectMenu.radioItem({
                          element: MenuItem(h, { label: fruit }),
                          value: fruit,
                          closeOnClick: true
                        })
                      )
                    )
                  )
                )
              )
          })
        ]
      }),
      DemoSection(h, {
        title: "Context menu",
        children: [
          Menu(h, {
            key: "context",
            props: {
              open: model.open.context,
              items: [
                { value: "open", label: "Open" },
                { value: "rename", label: "Rename" },
                { value: "duplicate", label: "Duplicate" },
                { value: "delete", label: "Delete" }
              ]
            },
            onEmit: handlers("context"),
            view: (contextMenu) =>
              contextMenu
                .contextTrigger(
                  h.div.class(className("bodyMedium")).attr("data-demo", "context-area").style(contextAreaStyle)
                )
                .children(
                  "Right-click, long-press, or focus and press Shift+F10",
                  contextMenu.positioner(h.div).children(
                    contextMenu.popup(h.div.attr("aria-label", "File")).children(
                      contextMenu.item({
                        element: MenuItem(h, { label: "Open", leadingIcon: "open_in_new" }),
                        value: "open"
                      }),
                      contextMenu.item({
                        element: MenuItem(h, { label: "Rename", leadingIcon: "edit" }),
                        value: "rename"
                      }),
                      contextMenu.item({
                        element: MenuItem(h, { label: "Duplicate", leadingIcon: "content_copy" }),
                        value: "duplicate"
                      }),
                      contextMenu.separator(h.div),
                      contextMenu.item({
                        element: MenuItem(h, { label: "Delete", leadingIcon: "delete" }),
                        value: "delete"
                      })
                    )
                  )
                )
          })
        ]
      }),
      h.p.class(className("bodyMedium")).attr("role", "status").children(`Picked: ${model.picked}`)
    )
})
