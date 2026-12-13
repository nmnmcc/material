import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "@nmnmcc/material/Checkbox"
import { Toolbar, ToolbarItem, type ToolbarColor } from "@nmnmcc/material/Toolbar"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ToolbarsDemoMessage = UiSchema.TaggedEnum({
  ToggledItem: { id: Schema.String, selected: Schema.Boolean },
  ClickedAction: { id: Schema.String },
  ClickedFab: {},
  ToggledExpanded: { expanded: Schema.Boolean },
  ToggledHidden: { hidden: Schema.Boolean }
})
type ToolbarsDemoMessage = typeof ToolbarsDemoMessage.Type

const colors: ReadonlyArray<ToolbarColor> = ["standard", "vibrant"]

export const ToolbarsDemo = Html.component({
  name: "ToolbarsDemo",
  model: Schema.Struct({
    selected: Schema.Array(Schema.String),
    last: Schema.String,
    expanded: Schema.Boolean,
    hidden: Schema.Boolean
  }),
  message: ToolbarsDemoMessage
}).make({
  init: () => ({
    selected: ["standard-bold", "vibrant-bold", "standard-edit", "vibrant-edit"],
    last: "",
    expanded: true,
    hidden: false
  }),
  update: {
    ToggledItem: ($, { id, selected }) =>
      $.evolve({ selected: (s) => (selected ? [...s, id] : s.filter((x) => x !== id)) }),
    ClickedAction: ($, { id }) => $.evolve({ last: id }),
    ClickedFab: ($) => $.evolve({ last: "fab" }),
    ToggledExpanded: ($, { expanded }) => $.evolve({ expanded }),
    ToggledHidden: ($, { hidden }) => $.evolve({ hidden })
  },
  view: (h, model) => {
    const isSelected = (id: string) => model.selected.includes(id)
    const toggle = (id: string) => (selected: boolean) => ToolbarsDemoMessage.ToggledItem({ id, selected })
    const press = (id: string) => ToolbarsDemoMessage.ClickedAction({ id })
    const formatting = (color: ToolbarColor) => [
      ToolbarItem.ToggleIconButton({
        id: "bold",
        icon: "format_bold",
        label: "Bold",
        selected: isSelected(`${color}-bold`),
        onToggle: toggle(`${color}-bold`)
      }),
      ToolbarItem.ToggleIconButton({
        id: "italic",
        icon: "format_italic",
        label: "Italic",
        selected: isSelected(`${color}-italic`),
        onToggle: toggle(`${color}-italic`)
      }),
      ToolbarItem.IconButton({ id: "link", icon: "link", label: "Insert link", onPress: press("link") }),
      ToolbarItem.IconButton({ id: "image", icon: "image", label: "Insert image", onPress: press("image") })
    ]
    // A floating toolbar paired with a FAB sits in a corner: the FAB stays put
    // and the toolbar folds into it, so neighbours don't move either.
    const stage = (toolbar: ReturnType<typeof Toolbar<ToolbarsDemoMessage>>, vertical = false) =>
      h.div
        .style({
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "flex-end",
          width: vertical ? "64px" : "200px",
          height: vertical ? "200px" : "64px"
        })
        .children(toolbar)
    return DemoPage(h, { title: "Toolbars" }).children(
      ...colors.map((color) =>
        DemoSection(h, {
          title: `Floating · ${color}`,
          id: `toolbar-floating-${color}`,
          children: [
            Toolbar(h, {
              key: `floating-${color}`,
              label: "Formatting",
              color,
              items: formatting(color)
            }).attrs({ "data-demo": `floating-${color}` }),
            Toolbar(h, {
              key: `floating-${color}-buttons`,
              label: "Mode",
              color,
              items: [
                ToolbarItem.ToggleButton({
                  id: "edit",
                  icon: "edit",
                  label: "Edit",
                  selected: isSelected(`${color}-edit`),
                  onToggle: toggle(`${color}-edit`)
                }),
                ToolbarItem.ToggleButton({
                  id: "view",
                  icon: "visibility",
                  label: "View",
                  selected: isSelected(`${color}-view`),
                  onToggle: toggle(`${color}-view`)
                }),
                ToolbarItem.IconButton({ id: "more", icon: "more_vert", label: "More", onPress: press("more") })
              ]
            }).attrs({ "data-demo": `floating-${color}-buttons` }),
            Toolbar(h, {
              key: `floating-${color}-disabled`,
              label: "Disabled actions",
              color,
              items: [
                ToolbarItem.IconButton({ id: "undo", icon: "undo", label: "Undo", disabled: true }),
                ToolbarItem.ToggleIconButton({
                  id: "pin",
                  icon: "push_pin",
                  label: "Pin",
                  selected: true,
                  disabled: true
                }),
                ToolbarItem.ToggleIconButton({
                  id: "star",
                  icon: "star",
                  label: "Star",
                  selected: false,
                  disabled: true
                }),
                ToolbarItem.ToggleButton({ id: "edit", label: "Edit", selected: false, disabled: true })
              ]
            }).attrs({ "data-demo": `floating-${color}-disabled` }),
            Toolbar(h, {
              key: `floating-${color}-vertical`,
              label: "Formatting",
              color,
              orientation: "vertical",
              items: formatting(color).slice(0, 3)
            }).attrs({ "data-demo": `floating-${color}-vertical` })
          ]
        })
      ),
      DemoSection(h, {
        title: "Floating with FAB",
        id: "toolbar-fab",
        children: [
          stage(
            Toolbar(h, {
              key: "fab-standard",
              label: "Photo actions",
              items: formatting("standard").slice(2),
              expanded: model.expanded,
              fab: { icon: "add", label: "Add", onPress: ToolbarsDemoMessage.ClickedFab() }
            }).attrs({ "data-demo": "fab-standard" })
          ),
          stage(
            Toolbar(h, {
              key: "fab-vibrant",
              label: "Photo actions",
              color: "vibrant",
              items: formatting("vibrant").slice(2),
              expanded: model.expanded,
              fab: { icon: "add", label: "Add", onPress: ToolbarsDemoMessage.ClickedFab() }
            }).attrs({ "data-demo": "fab-vibrant" })
          ),
          stage(
            Toolbar(h, {
              key: "fab-vertical",
              label: "Photo actions",
              orientation: "vertical",
              items: formatting("standard").slice(2),
              expanded: model.expanded,
              fab: { icon: "add", label: "Add", onPress: ToolbarsDemoMessage.ClickedFab() }
            }).attrs({ "data-demo": "fab-vertical" }),
            true
          ),
          stage(
            Toolbar(h, {
              key: "fab-collapsed",
              label: "Photo actions",
              items: formatting("standard").slice(2),
              expanded: false,
              fab: { icon: "add", label: "Add", onPress: ToolbarsDemoMessage.ClickedFab() }
            }).attrs({ "data-demo": "fab-collapsed" })
          ),
          stage(
            Toolbar(h, {
              key: "fab-medium",
              label: "Photo actions",
              color: "vibrant",
              items: formatting("vibrant").slice(2),
              expanded: model.expanded,
              fab: { icon: "add", label: "Add", size: "medium", onPress: ToolbarsDemoMessage.ClickedFab() }
            }).attrs({ "data-demo": "fab-medium" })
          ),
          h.div.attr("data-demo", "fab-expanded-toggle").children(
            Checkbox(h, {
              key: "expanded",
              label: "Expanded",
              checked: model.expanded,
              onToggle: (expanded) => ToolbarsDemoMessage.ToggledExpanded({ expanded })
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Emphasis and elevation",
        id: "toolbar-emphasis",
        children: colors.flatMap((color) => [
          Toolbar(h, {
            key: `emphasis-${color}`,
            label: "Drawing tools",
            color,
            items: [
              ToolbarItem.IconButton({
                id: "undo",
                icon: "undo",
                label: "Undo",
                width: "narrow",
                onPress: press("undo")
              }),
              ToolbarItem.IconButton({
                id: "redo",
                icon: "redo",
                label: "Redo",
                width: "narrow",
                onPress: press("redo")
              }),
              ToolbarItem.IconButton({
                id: "draw",
                icon: "draw",
                label: "Draw",
                style: "filled",
                width: "wide",
                onPress: press("draw")
              }),
              ToolbarItem.IconButton({
                id: "erase",
                icon: "ink_eraser",
                label: "Erase",
                style: "tonal",
                onPress: press("erase")
              }),
              ToolbarItem.IconButton({
                id: "off",
                icon: "ink_highlighter",
                label: "Highlight",
                style: "filled",
                disabled: true
              })
            ]
          }).attrs({ "data-demo": `emphasis-${color}` }),
          Toolbar(h, {
            key: `flat-${color}`,
            label: "Formatting",
            color,
            elevated: false,
            items: formatting(color).slice(2)
          }).attrs({ "data-demo": `flat-${color}` })
        ])
      }),
      ...colors.map((color) =>
        DemoSection(h, {
          title: `Docked · ${color}`,
          id: `toolbar-docked-${color}`,
          children: [
            h.div.style({ width: "412px", outline: "1px solid var(--md-sys-color-outline-variant)" }).children(
              Toolbar(h, {
                key: `docked-${color}`,
                label: "Message actions",
                configuration: "docked",
                color,
                items: [
                  ToolbarItem.IconButton({
                    id: "archive",
                    icon: "archive",
                    label: "Archive",
                    onPress: press("archive")
                  }),
                  ToolbarItem.IconButton({ id: "delete", icon: "delete", label: "Delete", onPress: press("delete") }),
                  ToolbarItem.ToggleIconButton({
                    id: "unread",
                    icon: "mark_email_unread",
                    label: "Mark unread",
                    selected: isSelected(`${color}-unread`),
                    onToggle: toggle(`${color}-unread`)
                  }),
                  ToolbarItem.IconButton({ id: "more", icon: "more_vert", label: "More", onPress: press("more") })
                ]
              }).attrs({ "data-demo": `docked-${color}` })
            ),
            h.div.style({ width: "412px", outline: "1px solid var(--md-sys-color-outline-variant)" }).children(
              Toolbar(h, {
                key: `docked-emphasis-${color}`,
                label: "Reply actions",
                configuration: "docked",
                color,
                items: [
                  ToolbarItem.IconButton({ id: "reply", icon: "reply", label: "Reply", onPress: press("reply") }),
                  ToolbarItem.IconButton({
                    id: "send",
                    icon: "send",
                    label: "Send",
                    style: "filled",
                    width: "wide",
                    onPress: press("send")
                  }),
                  ToolbarItem.IconButton({
                    id: "forward",
                    icon: "forward",
                    label: "Forward",
                    onPress: press("forward")
                  })
                ]
              }).attrs({ "data-demo": `docked-emphasis-${color}` })
            )
          ]
        })
      ),
      DemoSection(h, {
        title: "Hide on scroll",
        id: "toolbar-hidden",
        children: [
          // Each toolbar sits at the bottom of a clipped window; hidden, it slides out of it.
          ...(
            [
              ["docked", "0px"],
              ["floating", "16px"]
            ] as const
          ).map(([configuration, bottom]) =>
            h.div
              .key(configuration)
              .attr("data-demo", `${configuration}-hidden-stage`)
              .style({
                position: "relative",
                width: "412px",
                height: "120px",
                overflow: "hidden",
                outline: "1px solid var(--md-sys-color-outline-variant)"
              })
              .children(
                h.div
                  .style({ position: "absolute", insetInline: "0", bottom, display: "flex", justifyContent: "center" })
                  .children(
                    configuration === "docked"
                      ? Toolbar(h, {
                          key: "docked-hidden",
                          label: "Message actions",
                          configuration: "docked",
                          hidden: model.hidden,
                          items: [
                            ToolbarItem.IconButton({
                              id: "archive",
                              icon: "archive",
                              label: "Archive",
                              onPress: press("archive")
                            }),
                            ToolbarItem.IconButton({
                              id: "delete",
                              icon: "delete",
                              label: "Delete",
                              onPress: press("delete")
                            })
                          ]
                        }).attrs({ "data-demo": "docked-hidden" })
                      : Toolbar(h, {
                          key: "floating-hidden",
                          label: "Formatting",
                          hidden: model.hidden,
                          items: formatting("standard").slice(2)
                        }).attrs({ "data-demo": "floating-hidden" })
                  )
              )
          ),
          h.div.attr("data-demo", "hidden-toggle").children(
            Checkbox(h, {
              key: "hidden",
              label: "Hidden",
              checked: model.hidden,
              onToggle: (hidden) => ToolbarsDemoMessage.ToggledHidden({ hidden })
            })
          )
        ]
      }),
      h.p.attr("role", "status").children(model.last === "" ? "No action yet" : `Pressed ${model.last}`)
    )
  }
})
