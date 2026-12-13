import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  IconButton,
  type IconButtonColor,
  type IconButtonShape,
  type IconButtonSize,
  type IconButtonWidth,
  LinkIconButton,
  ToggleIconButton
} from "@nmnmcc/material/IconButton"
import { DemoPage, DemoSection } from "./DemoPage.ts"

/** A full-width row inside a section's row, one per size or shape. */
const Row = <M>(h: Html.H<M>) => h.div.class("demo-row").style({ flexBasis: "100%" })

const IconButtonsDemoMessage = UiSchema.TaggedEnum({
  ToggledIconButton: { id: Schema.String, selected: Schema.Boolean },
  ClickedIconButton: {}
})

const colors: ReadonlyArray<IconButtonColor> = ["filled", "tonal", "outlined", "standard"]
const sizes: ReadonlyArray<IconButtonSize> = ["extraSmall", "small", "medium", "large", "extraLarge"]
const widths: ReadonlyArray<IconButtonWidth> = ["narrow", "default", "wide"]
const shapes: ReadonlyArray<IconButtonShape> = ["round", "square"]

export const IconButtonsDemo = Html.component({
  name: "IconButtonsDemo",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), clicks: Schema.Finite }),
  message: IconButtonsDemoMessage
}).make({
  init: () => ({
    selected: ["preselected-filled", "preselected-tonal", "preselected-outlined", "preselected-standard"],
    clicks: 0
  }),
  update: {
    ToggledIconButton: ($, { id, selected }) =>
      $.evolve({ selected: (s) => (selected ? [...s, id] : s.filter((x) => x !== id)) }),
    ClickedIconButton: ($) => $.evolve({ clicks: (n) => n + 1 })
  },
  view: (h, model) =>
    DemoPage(h, { title: "Icon buttons" }).children(
      ...colors.map((color) =>
        DemoSection(h, {
          title: `${color} · sizes and widths`,
          id: `icon-button-${color}`,
          children: sizes.map((size) =>
            Row(h).children(
              shapes.flatMap((shape) =>
                widths.map((width) =>
                  IconButton(h, {
                    icon: "settings",
                    ariaLabel: `Settings, ${size} ${width} ${shape}`,
                    color,
                    size,
                    width,
                    shape,
                    onPress: IconButtonsDemoMessage.ClickedIconButton()
                  }).attrs({ "data-demo": `${color}-${size}-${width}-${shape}` })
                )
              )
            )
          )
        })
      ),
      DemoSection(h, {
        title: "Disabled",
        children: colors.flatMap((color) => [
          IconButton(h, { icon: "delete", ariaLabel: "Delete", color, disabled: true }).attrs({
            "data-demo": `${color}-disabled`
          }),
          IconButton(h, {
            icon: "delete",
            ariaLabel: "Delete (busy)",
            color,
            disabled: true,
            softDisabled: true
          }).attrs({ "data-demo": `${color}-soft-disabled` })
        ])
      }),
      ...colors.map((color) =>
        DemoSection(h, {
          title: `Toggle · ${color}`,
          id: `toggle-icon-button-${color}`,
          children: [
            ...shapes.map((shape) =>
              Row(h).children(
                sizes.map((size) => {
                  const id = `${color}-${size}-${shape}`
                  return ToggleIconButton(h, {
                    icon: "favorite",
                    ariaLabel: `Favorite, ${size} ${shape}`,
                    color,
                    size,
                    shape,
                    selected: model.selected.includes(id),
                    onToggle: (selected) => IconButtonsDemoMessage.ToggledIconButton({ id, selected })
                  }).attrs({ "data-demo": `toggle-${id}` })
                })
              )
            ),
            ToggleIconButton(h, {
              icon: "favorite",
              ariaLabel: "Favorite (selected)",
              color,
              selected: model.selected.includes(`preselected-${color}`),
              onToggle: (selected) => IconButtonsDemoMessage.ToggledIconButton({ id: `preselected-${color}`, selected })
            }).attrs({ "data-demo": `toggle-${color}-selected` }),
            ToggleIconButton(h, {
              icon: "favorite",
              ariaLabel: "Favorite (disabled)",
              color,
              selected: false,
              disabled: true
            }).attrs({ "data-demo": `toggle-${color}-disabled` }),
            ToggleIconButton(h, {
              icon: "favorite",
              ariaLabel: "Favorite (selected, disabled)",
              color,
              selected: true,
              disabled: true
            }).attrs({ "data-demo": `toggle-${color}-selected-disabled` })
          ]
        })
      ),
      DemoSection(h, {
        title: "Toggle with a selected icon",
        children: [
          ToggleIconButton(h, {
            icon: "volume_up",
            selectedIcon: "volume_off",
            ariaLabel: "Mute",
            color: "tonal",
            size: "medium",
            selected: model.selected.includes("mute"),
            onToggle: (selected) => IconButtonsDemoMessage.ToggledIconButton({ id: "mute", selected })
          }).attrs({ "data-demo": "toggle-selected-icon" })
        ]
      }),
      DemoSection(h, {
        title: "Link icon button",
        children: [
          LinkIconButton(h, { icon: "open_in_new", ariaLabel: "Open the guidelines", href: "/icon-buttons" }).attrs({
            "data-demo": "link"
          })
        ]
      }),
      h.p.attr("role", "status").children(`Pressed ${model.clicks} times`)
    )
})
