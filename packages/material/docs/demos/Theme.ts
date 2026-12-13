import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button, ToggleButton } from "@nmnmcc/material/Button"
import * as Color from "@nmnmcc/material/Color"
import { CenteredSlider } from "@nmnmcc/material/Slider"
import { ColorSource, Mode, MotionScheme, Theme, ThemeConfig, defaultConfig, scheme } from "@nmnmcc/material/Theme"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const contrasts = ["standard", "medium", "high"] as const

const ThemeDemoMessage = UiSchema.TaggedEnum({
  PickedSource: { color: ColorSource },
  ChangedSourceColor: { source: Schema.String },
  PickedVariant: { variant: Color.Variant },
  ChangedContrast: { contrast: Schema.Finite },
  PickedMode: { mode: Mode },
  PickedMotion: { motion: MotionScheme }
})

const dynamic = (color: ColorSource) =>
  color._tag === "Dynamic"
    ? color
    : ColorSource.Dynamic({ source: "#6750a4", variant: "tonalSpot", contrast: 0, specVersion: "2021" })

const groups: ReadonlyArray<readonly [string, ReadonlyArray<Color.ColorRole>]> = [
  [
    "Primary",
    [
      "primary",
      "onPrimary",
      "primaryContainer",
      "onPrimaryContainer",
      "primaryFixed",
      "primaryFixedDim",
      "onPrimaryFixed",
      "onPrimaryFixedVariant",
      "inversePrimary"
    ]
  ],
  [
    "Secondary",
    [
      "secondary",
      "onSecondary",
      "secondaryContainer",
      "onSecondaryContainer",
      "secondaryFixed",
      "secondaryFixedDim",
      "onSecondaryFixed",
      "onSecondaryFixedVariant"
    ]
  ],
  [
    "Tertiary",
    [
      "tertiary",
      "onTertiary",
      "tertiaryContainer",
      "onTertiaryContainer",
      "tertiaryFixed",
      "tertiaryFixedDim",
      "onTertiaryFixed",
      "onTertiaryFixedVariant"
    ]
  ],
  ["Error", ["error", "onError", "errorContainer", "onErrorContainer"]],
  [
    "Surface",
    [
      "surface",
      "surfaceDim",
      "surfaceBright",
      "surfaceContainerLowest",
      "surfaceContainerLow",
      "surfaceContainer",
      "surfaceContainerHigh",
      "surfaceContainerHighest",
      "onSurface",
      "onSurfaceVariant",
      "surfaceVariant",
      "surfaceTint",
      "inverseSurface",
      "inverseOnSurface",
      "background",
      "onBackground"
    ]
  ],
  ["Outline and other", ["outline", "outlineVariant", "shadow", "scrim"]]
]

export const ThemeDemo = Html.component({
  name: "ThemeDemo",
  model: ThemeConfig,
  message: ThemeDemoMessage
}).make({
  init: () => ({ ...defaultConfig, typeface: "googleSansFlex" }),
  update: {
    PickedSource: ($, { color }) => $.evolve({ color }),
    ChangedSourceColor: ($, { source }) =>
      Schema.is(Color.Hex)(source)
        ? $.evolve({ color: (c) => ColorSource.Dynamic({ ...dynamic(c), source }) })
        : $.model,
    PickedVariant: ($, { variant }) => $.evolve({ color: (c) => ColorSource.Dynamic({ ...dynamic(c), variant }) }),
    ChangedContrast: ($, { contrast }) => $.evolve({ color: (c) => ColorSource.Dynamic({ ...dynamic(c), contrast }) }),
    PickedMode: ($, { mode }) => $.evolve({ mode }),
    PickedMotion: ($, { motion }) => $.evolve({ motion })
  },
  view: (h, model) => {
    const color = model.color
    const current = dynamic(color)
    const resolved = scheme(color, model.mode === "dark")
    const toggle = (label: string, selected: boolean, message: typeof ThemeDemoMessage.Type) =>
      ToggleButton(h, { label, color: "outlined", size: "extraSmall", selected, onToggle: () => message })
    return DemoPage(h, { title: "Theme" }).children(
      DemoSection(h, {
        title: "Baseline",
        children: contrasts.map((contrast) =>
          toggle(
            contrast,
            color._tag === "Baseline" && color.contrast === contrast,
            ThemeDemoMessage.PickedSource({ color: ColorSource.Baseline({ contrast }) })
          )
        )
      }),
      DemoSection(h, {
        title: "Dynamic color",
        children: [
          h.label.class("demo-field", className("labelLarge")).children(
            "Source ",
            h.input
              .attrs({ type: "color", "data-demo": "source" })
              .value(current.source)
              .on("input", ({ value }) => ThemeDemoMessage.ChangedSourceColor({ source: value }))
          ),
          h.div.class("demo-contrast").children(
            h.span.class(className("labelLarge")).children("Contrast"),
            CenteredSlider(h, {
              key: "contrast",
              label: "Contrast",
              size: "extraSmall",
              min: -1,
              max: 1,
              step: 0.5,
              stops: true,
              value: current.contrast,
              onMove: (contrast) => ThemeDemoMessage.ChangedContrast({ contrast })
            })
          ),
          ...Color.Variant.literals.map((variant) =>
            toggle(
              variant,
              color._tag === "Dynamic" && color.variant === variant,
              ThemeDemoMessage.PickedVariant({ variant })
            )
          )
        ]
      }),
      DemoSection(h, {
        title: "Mode and motion",
        children: [
          ...Mode.literals.map((mode) => toggle(mode, model.mode === mode, ThemeDemoMessage.PickedMode({ mode }))),
          ...MotionScheme.literals.map((motion) =>
            toggle(motion, model.motion === motion, ThemeDemoMessage.PickedMotion({ motion }))
          )
        ]
      }),
      Theme(h, model)
        .class("demo-theme-preview")
        .attr("data-demo", "preview")
        .children(
          h.div
            .class("demo-row")
            .children(
              Button(h, { label: "Filled", icon: "add" }),
              Button(h, { label: "Tonal", color: "tonal" }),
              Button(h, { label: "Elevated", color: "elevated" }),
              Button(h, { label: "Outlined", color: "outlined" }),
              Button(h, { label: "Text", color: "text" })
            ),
          ...groups.map(([title, roles]) =>
            h.section.key(title).children(
              h.h3.class(className("titleSmall")).children(title),
              h.div.class("demo-swatches").children(
                roles.map((role) =>
                  h.div
                    .key(role)
                    .class("demo-swatch")
                    .attr("data-role", role)
                    .style({ backgroundColor: `var(${Color.cssVariable(role)})` })
                    .children(
                      h.span.class(className("labelMedium")).children(role),
                      h.span.class(className("labelSmall")).children(model.mode === "system" ? "" : resolved[role])
                    )
                )
              )
            )
          )
        )
    )
  }
})
