import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "@nmnmcc/material/Radio"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const RadioDemoMessage = UiSchema.TaggedEnum({
  PickedRadio: { group: Schema.String, value: Schema.String }
})

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" }
]

const pick = (group: string) => (value: string) => RadioDemoMessage.PickedRadio({ group, value })

export const RadioDemo = Html.component({
  name: "RadioDemo",
  model: Schema.Struct({ picked: Schema.Record(Schema.String, Schema.String) }),
  message: RadioDemoMessage
}).make({
  init: () => ({ picked: { states: "selected", sizes: "medium", error: "a", row: "day" } }),
  update: {
    PickedRadio: ($, { group, value }) => $.evolve({ picked: (picked) => ({ ...picked, [group]: value }) })
  },
  view: (h, model) => {
    return DemoPage(h, { title: "Radio button" }).children(
      DemoSection(h, {
        title: "Selected and unselected",
        id: "radio-states",
        children: [
          h.div.attr("data-demo", "states").children(
            RadioGroup(h, {
              key: "states",
              label: "States",
              orientation: "horizontal",
              value: model.picked["states"] ?? null,
              items: [
                { value: "selected", ariaLabel: "Selected" },
                { value: "unselected", ariaLabel: "Unselected" }
              ],
              onPick: pick("states")
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Disabled",
        id: "radio-disabled",
        children: [
          h.div.attr("data-demo", "disabled").children(
            RadioGroup(h, {
              key: "disabled",
              label: "Disabled",
              orientation: "horizontal",
              disabled: true,
              value: "selected",
              items: [
                { value: "selected", ariaLabel: "Disabled selected" },
                { value: "unselected", ariaLabel: "Disabled unselected" }
              ]
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Labelled group",
        id: "radio-labels",
        children: [
          h.div.attr("data-demo", "labels").children(
            RadioGroup(h, {
              key: "sizes",
              label: "Size",
              name: "size",
              value: model.picked["sizes"] ?? null,
              items: [...sizes, { value: "huge", label: "Huge (sold out)", disabled: true }],
              onPick: pick("sizes")
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Error",
        id: "radio-error",
        children: [
          h.div.attr("data-demo", "error").children(
            RadioGroup(h, {
              key: "error",
              label: "Delivery",
              error: true,
              value: model.picked["error"] ?? null,
              items: [
                { value: "a", label: "Standard" },
                { value: "b", label: "Express" }
              ],
              onPick: pick("error")
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Nothing picked",
        id: "radio-none",
        children: [
          h.button.attr("type", "button").attr("tabindex", "0").attr("data-demo", "before-none").children("Before"),
          h.div.attr("data-demo", "none").children(
            RadioGroup(h, {
              key: "none",
              label: "Plan",
              value: model.picked["none"] ?? null,
              items: [
                { value: "free", label: "Free" },
                { value: "paid", label: "Paid" }
              ],
              onPick: pick("none")
            })
          ),
          h.button.attr("type", "button").attr("tabindex", "0").attr("data-demo", "after-none").children("After")
        ]
      }),
      DemoSection(h, {
        title: "Horizontal",
        id: "radio-row",
        children: [
          h.div.attr("data-demo", "row").children(
            RadioGroup(h, {
              key: "row",
              label: "Theme",
              orientation: "horizontal",
              value: model.picked["row"] ?? null,
              items: [
                { value: "day", label: "Day" },
                { value: "night", label: "Night" },
                {
                  value: "auto",
                  label: "Automatic"
                }
              ],
              onPick: pick("row")
            })
          )
        ]
      })
    )
  }
})
