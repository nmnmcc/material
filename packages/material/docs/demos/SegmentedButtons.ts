import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type Segment, SegmentedButton, type SegmentedButtonDensity } from "@nmnmcc/material/SegmentedButton"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const SegmentedButtonsDemoMessage = UiSchema.TaggedEnum({
  ChangedSegments: { id: Schema.String, value: Schema.Array(Schema.String) }
})

const densities: ReadonlyArray<SegmentedButtonDensity> = [0, -1, -2, -3]

const labelled = (count: number): ReadonlyArray<Segment> =>
  Array.from({ length: count }, (_, i) => ({ value: `s${i + 1}`, label: "Label" }))

const withIcons: ReadonlyArray<Segment> = [
  { value: "walk", label: "Walk", icon: "directions_walk" },
  { value: "transit", label: "Transit", icon: "directions_transit" },
  { value: "drive", label: "Drive", icon: "directions_car" }
]

const iconsOnly: ReadonlyArray<Segment> = [
  { value: "left", icon: "format_align_left", ariaLabel: "Align left" },
  { value: "center", icon: "format_align_center", ariaLabel: "Align center" },
  { value: "right", icon: "format_align_right", ariaLabel: "Align right" }
]

const onChange = (id: string) => (value: ReadonlyArray<string>) =>
  SegmentedButtonsDemoMessage.ChangedSegments({ id, value: [...value] })

export const SegmentedButtonsDemo = Html.component({
  name: "SegmentedButtonsDemo",
  model: Schema.Struct({ values: Schema.Record(Schema.String, Schema.Array(Schema.String)) }),
  message: SegmentedButtonsDemoMessage
}).make({
  init: () => ({ values: {} }),
  update: {
    ChangedSegments: ($, { id, value }) => $.evolve({ values: (values) => ({ ...values, [id]: value }) })
  },
  view: (h, model) => {
    const value = (id: string, initial: ReadonlyArray<string>) => model.values[id] ?? initial
    const demo = (id: string, child: ReturnType<typeof SegmentedButton<typeof SegmentedButtonsDemoMessage.Type>>) =>
      h.div.attr("data-demo", id).children(child)
    return DemoPage(h, { title: "Segmented buttons" }).children(
      DemoSection(h, {
        title: "Segments (single-select, required)",
        children: [2, 3, 4, 5].map((count) =>
          demo(
            `segments-${count}`,
            SegmentedButton(h, {
              key: `segments-${count}`,
              ariaLabel: `${count} options`,
              segments: labelled(count),
              value: value(`segments-${count}`, ["s1"]),
              required: true,
              onChange: onChange(`segments-${count}`)
            })
          )
        )
      }),
      DemoSection(h, {
        title: "Density",
        children: densities.map((density) =>
          demo(
            `density-${-density}`,
            SegmentedButton(h, {
              key: `density-${density}`,
              ariaLabel: `Density ${density}`,
              density,
              segments: labelled(3),
              value: value(`density-${density}`, ["s1"]),
              required: true,
              onChange: onChange(`density-${density}`)
            })
          )
        )
      }),
      DemoSection(h, {
        title: "Label & icon, icon only (multi-select)",
        children: [
          demo(
            "icons",
            SegmentedButton(h, {
              key: "icons",
              ariaLabel: "Travel mode",
              multiple: true,
              segments: withIcons,
              value: value("icons", ["walk"]),
              onChange: onChange("icons")
            })
          ),
          demo(
            "icon-only",
            SegmentedButton(h, {
              key: "icon-only",
              ariaLabel: "Alignment",
              segments: iconsOnly,
              value: value("icon-only", ["left"]),
              onChange: onChange("icon-only")
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "States",
        children: [
          demo(
            "disabled-segment",
            SegmentedButton(h, {
              key: "disabled-segment",
              ariaLabel: "Plan",
              segments: [
                { value: "free", label: "Free" },
                { value: "pro", label: "Pro" },
                { value: "team", label: "Team", disabled: true }
              ],
              value: value("disabled-segment", ["free"]),
              onChange: onChange("disabled-segment")
            })
          ),
          demo(
            "disabled",
            SegmentedButton(h, {
              key: "disabled",
              ariaLabel: "Unavailable",
              disabled: true,
              segments: withIcons,
              value: ["transit"]
            })
          ),
          demo(
            "no-checkmark",
            SegmentedButton(h, {
              key: "no-checkmark",
              ariaLabel: "Sort",
              showCheckmark: false,
              segments: [
                { value: "new", label: "Newest" },
                { value: "top", label: "Top" }
              ],
              value: value("no-checkmark", ["new"]),
              required: true,
              onChange: onChange("no-checkmark")
            })
          )
        ]
      })
    )
  }
})
