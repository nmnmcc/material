import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button, ToggleButton } from "@nmnmcc/material/Button"
import { Hex } from "@nmnmcc/material/Color"
import { Switch } from "@nmnmcc/material/Switch"
import { ColorSource, defaultConfig, Theme, type ThemeConfig } from "@nmnmcc/material/Theme"

const sources = { Teal: "#006a6a", Amber: "#8b5000", Rose: "#b4245e" } as const

const themeOf = (source: Hex): ThemeConfig => ({
  ...defaultConfig,
  color: ColorSource.Dynamic({ source, variant: "tonalSpot", contrast: 0, specVersion: "2025" })
})

const panel = { display: "flex", alignItems: "center", gap: "12px", padding: "16px", borderRadius: "16px" }

const Message = UiSchema.TaggedEnum({ PickedSource: { source: Hex }, ToggledAlerts: { on: Schema.Boolean } })

export const Example = Html.component({
  name: "DynamicColor",
  model: Schema.Struct({ source: Hex, alerts: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ source: sources.Teal, alerts: true }),
  update: {
    PickedSource: ($, { source }) => $.evolve({ source: () => source }),
    ToggledAlerts: ($, { on }) => $.evolve({ alerts: () => on })
  },
  view: (h, model) =>
    h.div(
      Object.entries(sources).map(([name, source]) =>
        ToggleButton(h, {
          label: name,
          color: "outlined",
          size: "extraSmall",
          selected: model.source === source,
          onToggle: () => Message.PickedSource({ source })
        }).key(name)
      ),
      Theme(h, themeOf(model.source), panel).children(
        Button(h, { label: "Book", icon: "event" }),
        Button(h, { label: "Details", color: "tonal" }),
        Switch(h, {
          label: "Alerts",
          checked: model.alerts,
          onToggle: (on) => Message.ToggledAlerts({ on })
        })
      )
    )
})
