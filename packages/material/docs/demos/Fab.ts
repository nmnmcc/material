import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleButton } from "@nmnmcc/material/Button"
import { ExtendedFab, type ExtendedFabSize, Fab, type FabColor, type FabSize } from "@nmnmcc/material/Fab"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const FabDemoMessage = UiSchema.TaggedEnum({
  ClickedFab: {},
  ToggledExpanded: { expanded: Schema.Boolean }
})

const colors: ReadonlyArray<FabColor> = [
  "primaryContainer",
  "secondaryContainer",
  "tertiaryContainer",
  "primary",
  "secondary",
  "tertiary",
  "surface"
]
const fabSizes: ReadonlyArray<FabSize> = ["small", "default", "medium", "large"]
const extendedSizes: ReadonlyArray<ExtendedFabSize> = ["small", "medium", "large"]

export const FabDemo = Html.component({
  name: "FabDemo",
  model: Schema.Struct({ expanded: Schema.Boolean, clicks: Schema.Finite }),
  message: FabDemoMessage
}).make({
  init: () => ({ expanded: true, clicks: 0 }),
  update: {
    ClickedFab: ($) => $.evolve({ clicks: (n) => n + 1 }),
    ToggledExpanded: ($, { expanded }) => $.evolve({ expanded })
  },
  view: (h, model) =>
    DemoPage(h, { title: "FAB & extended FAB" }).children(
      ...colors.map((color) =>
        DemoSection(h, {
          title: `FAB · ${color}`,
          id: `fab-${color}`,
          children: fabSizes.map((size) =>
            Fab(h, { icon: "edit", ariaLabel: "Compose", color, size, onPress: FabDemoMessage.ClickedFab() }).attrs({
              "data-demo": `fab-${color}-${size}`
            })
          )
        })
      ),
      ...colors.map((color) =>
        DemoSection(h, {
          title: `Extended FAB · ${color}`,
          id: `extended-fab-${color}`,
          children: extendedSizes.map((size) =>
            ExtendedFab(h, { icon: "edit", label: "Compose", color, size, onPress: FabDemoMessage.ClickedFab() }).attrs(
              { "data-demo": `extended-${color}-${size}` }
            )
          )
        })
      ),
      DemoSection(h, {
        title: "Extended FAB · label only",
        children: extendedSizes.map((size) =>
          ExtendedFab(h, { label: "Compose", size, onPress: FabDemoMessage.ClickedFab() }).attrs({
            "data-demo": `extended-label-${size}`
          })
        )
      }),
      DemoSection(h, {
        title: "Extended FAB · expanded and collapsed",
        id: "extended-fab-collapse",
        children: [
          ToggleButton(h, {
            label: "Expanded",
            color: "tonal",
            size: "small",
            selected: model.expanded,
            onToggle: (expanded) => FabDemoMessage.ToggledExpanded({ expanded })
          }),
          ...extendedSizes.map((size) =>
            ExtendedFab(h, {
              icon: "edit",
              label: "Compose",
              size,
              expanded: model.expanded,
              onPress: FabDemoMessage.ClickedFab()
            }).attrs({ "data-demo": `extended-toggle-${size}` })
          ),
          ...extendedSizes.map((size) =>
            ExtendedFab(h, { icon: "edit", label: "Compose", size, expanded: false, color: "tertiary" }).attrs({
              "data-demo": `extended-collapsed-${size}`
            })
          )
        ]
      }),
      h.p.attr("role", "status").children(`Pressed ${model.clicks} times`)
    )
})
