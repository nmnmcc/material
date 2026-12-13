import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import {
  ButtonGroup,
  type ButtonGroupColor,
  type ButtonGroupShape,
  type ButtonGroupSize,
  ToggleButtonGroup,
  type ToggleButtonGroupItem
} from "@nmnmcc/material/ButtonGroup"
import { IconButton } from "@nmnmcc/material/IconButton"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ButtonGroupsDemoMessage = UiSchema.TaggedEnum({
  ChangedGroup: { id: Schema.String, value: Schema.Array(Schema.String) },
  ClickedAction: { action: Schema.String }
})

const sizes: ReadonlyArray<ButtonGroupSize> = ["extraSmall", "small", "medium", "large", "extraLarge"]
const colors: ReadonlyArray<ButtonGroupColor> = ["filled", "tonal", "outlined", "elevated"]
const shapes: ReadonlyArray<ButtonGroupShape> = ["round", "square"]

const formatting: ReadonlyArray<ToggleButtonGroupItem> = [
  { value: "bold", label: "Bold", icon: "format_bold" },
  { value: "italic", label: "Italic", icon: "format_italic" },
  { value: "underlined", label: "Underline", icon: "format_underlined" },
  { value: "strikethrough", label: "Strikethrough", icon: "format_strikethrough" }
]

const labels: ReadonlyArray<ToggleButtonGroupItem> = [
  { value: "one", label: "Label" },
  { value: "two", label: "Label" },
  { value: "three", label: "Label" }
]

const views: ReadonlyArray<ToggleButtonGroupItem> = [
  { value: "day", label: "Day", icon: "calendar_view_day" },
  { value: "week", label: "Week", icon: "calendar_view_week" },
  { value: "month", label: "Month", icon: "calendar_view_month" }
]

const onChange = (id: string) => (value: ReadonlyArray<string>) =>
  ButtonGroupsDemoMessage.ChangedGroup({ id, value: [...value] })

const clicked = (name: string) => ButtonGroupsDemoMessage.ClickedAction({ action: name })

export const ButtonGroupsDemo = Html.component({
  name: "ButtonGroupsDemo",
  model: Schema.Struct({
    groups: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    last: Schema.String
  }),
  message: ButtonGroupsDemoMessage
}).make({
  init: () => ({ groups: {}, last: "none" }),
  update: {
    ChangedGroup: ($, { id, value }) => $.evolve({ groups: (groups) => ({ ...groups, [id]: value }) }),
    ClickedAction: ($, { action }) => $.evolve({ last: () => action })
  },
  view: (h, model) => {
    const value = (id: string, initial: ReadonlyArray<string> = []) => model.groups[id] ?? initial
    return DemoPage(h, { title: "Button groups" }).children(
      DemoSection(h, {
        title: "Standard · actions (press one to see its neighbours make room)",
        children: sizes.map((size) =>
          ButtonGroup(h, {
            key: `actions-${size}`,
            size,
            ariaLabel: "Playback",
            attributes: { "data-demo": `actions-${size}` },
            items: [
              {
                value: "previous",
                button: IconButton(h, {
                  icon: "skip_previous",
                  ariaLabel: "Previous",
                  color: "tonal",
                  size,
                  onPress: clicked("previous")
                })
              },
              {
                value: "play",
                button: IconButton(h, {
                  icon: "play_arrow",
                  ariaLabel: "Play",
                  color: "filled",
                  size,
                  width: "wide",
                  filled: true,
                  onPress: clicked("play")
                })
              },
              {
                value: "next",
                button: IconButton(h, {
                  icon: "skip_next",
                  ariaLabel: "Next",
                  color: "tonal",
                  size,
                  onPress: clicked("next")
                })
              }
            ]
          })
        )
      }),
      DemoSection(h, {
        title: "Standard · label buttons",
        children: sizes.map((size) =>
          ButtonGroup(h, {
            key: `label-actions-${size}`,
            size,
            ariaLabel: "Edit",
            attributes: { "data-demo": `label-actions-${size}` },
            items: [
              { value: "undo", button: Button(h, { label: "Undo", color: "tonal", size, onPress: clicked("undo") }) },
              { value: "save", button: Button(h, { label: "Save", color: "filled", size, onPress: clicked("save") }) },
              { value: "share", button: Button(h, { label: "Share", color: "tonal", size, onPress: clicked("share") }) }
            ]
          })
        )
      }),
      ...colors.flatMap((color) =>
        shapes.map((shape) =>
          DemoSection(h, {
            title: `Standard · ${color} · ${shape} (multi-select)`,
            children: sizes.flatMap((size) => {
              const icons = `standard-${color}-${shape}-${size}-icon`
              const text = `standard-${color}-${shape}-${size}-label`
              return [
                ToggleButtonGroup(h, {
                  size,
                  shape,
                  color,
                  iconOnly: true,
                  multiple: true,
                  ariaLabel: "Formatting",
                  items: formatting,
                  value: value(icons),
                  onChange: onChange(icons),
                  key: icons,
                  attributes: { "data-demo": icons }
                }),
                ToggleButtonGroup(h, {
                  size,
                  shape,
                  color,
                  multiple: true,
                  ariaLabel: "Options",
                  items: labels,
                  value: value(text),
                  onChange: onChange(text),
                  key: text,
                  attributes: { "data-demo": text }
                })
              ]
            })
          })
        )
      ),
      ...shapes.map((shape) =>
        DemoSection(h, {
          title: `Connected · ${shape} (single-select, required)`,
          children: sizes.map((size) => {
            const id = `connected-${shape}-${size}`
            return ToggleButtonGroup(h, {
              variant: "connected",
              size,
              shape,
              required: true,
              ariaLabel: "Calendar view",
              items: views,
              value: value(id, ["day"]),
              onChange: onChange(id),
              key: id,
              attributes: { "data-demo": id }
            })
          })
        })
      ),
      DemoSection(h, {
        title: "Connected · multi-select, single-select, disabled",
        children: [
          ToggleButtonGroup(h, {
            variant: "connected",
            multiple: true,
            ariaLabel: "Formatting",
            items: formatting.slice(0, 3),
            value: value("connected-multi", ["bold"]),
            onChange: onChange("connected-multi"),
            key: "connected-multi",
            attributes: { "data-demo": "connected-multi" }
          }),
          ToggleButtonGroup(h, {
            variant: "connected",
            ariaLabel: "Size",
            items: [
              { value: "s", label: "Small" },
              { value: "m", label: "Medium" },
              { value: "l", label: "Large", disabled: true }
            ],
            value: value("connected-single"),
            onChange: onChange("connected-single"),
            key: "connected-single",
            attributes: { "data-demo": "connected-single" }
          }),
          ToggleButtonGroup(h, {
            variant: "connected",
            disabled: true,
            ariaLabel: "Unavailable",
            items: labels,
            value: ["one"],
            onChange: onChange("connected-disabled"),
            key: "connected-disabled",
            attributes: { "data-demo": "connected-disabled" }
          }),
          ToggleButtonGroup(h, {
            variant: "connected",
            iconOnly: true,
            iconWidth: "default",
            multiple: true,
            ariaLabel: "Formatting",
            items: formatting,
            value: value("connected-icons", ["italic"]),
            onChange: onChange("connected-icons"),
            key: "connected-icons",
            attributes: { "data-demo": "connected-icons" }
          })
        ]
      }),
      h.p.attr("role", "status").children(`Last action: ${model.last}`)
    )
  }
})
