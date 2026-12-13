import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SplitButton } from "@nmnmcc/material/SplitButton"

const Message = UiSchema.TaggedEnum({
  ClickedSend: {},
  ToggledSendMenu: { open: Schema.Boolean },
  PickedSendOption: { value: Schema.String }
})

export const Example = Html.component({
  name: "SplitButtonExample",
  model: Schema.Struct({ menuOpen: Schema.Boolean, status: Schema.String }),
  message: Message
}).make({
  init: () => ({ menuOpen: false, status: "Draft" }),
  update: {
    ClickedSend: ($) => $.evolve({ status: () => "Sent" }),
    ToggledSendMenu: ($, { open }) => $.evolve({ menuOpen: () => open }),
    PickedSendOption: ($, { value }) =>
      $.evolve({ menuOpen: () => false, status: () => (value === "schedule" ? "Scheduled" : "Saved as template") })
  },
  view: (h, model) =>
    h.div(
      SplitButton(h, {
        label: "Send",
        icon: "send",
        onPress: Message.ClickedSend(),
        menuLabel: "More send options",
        open: model.menuOpen,
        onOpenChange: (open) => Message.ToggledSendMenu({ open }),
        items: [
          { value: "schedule", label: "Schedule send", icon: "schedule" },
          { value: "template", label: "Save as template", icon: "description" }
        ],
        onPick: (value) => Message.PickedSendOption({ value })
      }),
      h.span(model.status)
    )
})
