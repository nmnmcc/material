import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  SplitButton,
  type SplitButtonColor,
  type SplitButtonItem,
  type SplitButtonSize
} from "@nmnmcc/material/SplitButton"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const SplitButtonsDemoMessage = UiSchema.TaggedEnum({
  RequestedMenu: { id: Schema.String, open: Schema.Boolean },
  ClickedAction: { id: Schema.String },
  PickedItem: { id: Schema.String, value: Schema.String }
})

const colors: ReadonlyArray<SplitButtonColor> = ["filled", "tonal", "elevated", "outlined"]
const sizes: ReadonlyArray<SplitButtonSize> = ["extraSmall", "small", "medium", "large", "extraLarge"]

const items: ReadonlyArray<SplitButtonItem> = [
  { value: "schedule", label: "Schedule send", icon: "schedule_send" },
  { value: "draft", label: "Save as draft", icon: "draft" },
  { value: "discard", label: "Discard", icon: "delete" },
  { value: "encrypt", label: "Encrypt", icon: "lock", disabled: true }
]

export const SplitButtonsDemo = Html.component({
  name: "SplitButtonsDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String), status: Schema.String }),
  message: SplitButtonsDemoMessage
}).make({
  init: () => ({ open: ["open-medium"], status: "Nothing picked yet" }),
  update: {
    RequestedMenu: ($, { id, open }) =>
      $.evolve({ open: (ids) => (open ? [...ids.filter((x) => x !== id), id] : ids.filter((x) => x !== id)) }),
    ClickedAction: ($, { id }) => $.evolve({ status: () => `Sent from ${id}` }),
    PickedItem: ($, { id, value }) => $.evolve({ status: () => `Picked ${value} from ${id}` })
  },
  view: (h, model) => {
    const split = (
      id: string,
      options: {
        readonly color?: SplitButtonColor
        readonly size?: SplitButtonSize
        readonly disabled?: boolean
        readonly icon?: string | undefined
      }
    ) =>
      SplitButton(h, {
        key: id,
        label: "Send",
        icon: "icon" in options ? options.icon : "send",
        color: options.color,
        size: options.size,
        disabled: options.disabled,
        onPress: SplitButtonsDemoMessage.ClickedAction({ id }),
        menuLabel: "More send options",
        open: model.open.includes(id),
        onOpenChange: (open) => SplitButtonsDemoMessage.RequestedMenu({ id, open }),
        items,
        onPick: (value) => SplitButtonsDemoMessage.PickedItem({ id, value })
      }).attrs({ "data-demo": id })
    return DemoPage(h, { title: "Split buttons" }).children(
      h.p.attr("role", "status").children(model.status),
      DemoSection(h, {
        title: "Menu open",
        children: [
          h.div.style({ paddingBlockEnd: "220px" }).children(split("open-medium", { size: "medium", color: "tonal" }))
        ]
      }),
      ...colors.map((color) =>
        DemoSection(h, {
          title: color,
          id: `split-button-${color}`,
          children: sizes.map((size) => split(`${color}-${size}`, { color, size }))
        })
      ),
      DemoSection(h, {
        title: "Label only",
        children: sizes.map((size) => split(`label-${size}`, { size, icon: undefined }))
      }),
      DemoSection(h, {
        title: "Disabled",
        children: colors.map((color) => split(`${color}-disabled`, { color, disabled: true }))
      })
    )
  }
})
