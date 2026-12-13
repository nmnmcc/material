import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import {
  CircularProgress,
  LinearProgress,
  type ProgressThickness,
  type ProgressVariant
} from "@nmnmcc/material/Progress"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ProgressDemoMessage = UiSchema.TaggedEnum({
  ClickedStep: { by: Schema.Finite },
  ClickedSet: { value: Schema.Finite },
  ToggledIndeterminate: {}
})

const variants: ReadonlyArray<ProgressVariant> = ["flat", "wavy"]
const thicknesses: ReadonlyArray<ProgressThickness> = [4, 8]
const linearValues = [0, 10, 20, 50, 80, 100] as const
const circularValues = [0, 10, 30, 50, 80, 100] as const

const caption = <M>(h: Html.H<M>, text: string) => h.span.class(className("labelMedium")).children(text)

export const ProgressDemo = Html.component({
  name: "ProgressDemo",
  model: Schema.Struct({ value: Schema.Finite, indeterminate: Schema.Boolean }),
  message: ProgressDemoMessage
}).make({
  init: () => ({ value: 40, indeterminate: false }),
  update: {
    ClickedStep: ($, { by }) => $.evolve({ value: (v) => Math.min(100, Math.max(0, v + by)) }),
    ClickedSet: ($, { value }) => $.evolve({ value }),
    ToggledIndeterminate: ($) => $.evolve({ indeterminate: (i) => !i })
  },
  view: (h, model) => {
    const value = model.indeterminate ? null : model.value
    const linear = (variant: ProgressVariant, thickness: ProgressThickness, v: number | null, id: string) =>
      h.div
        .key(id)
        .class("demo-progress-linear")
        .attr("data-demo", id)
        .style({
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          width: "404px"
        })
        .children(
          caption(h, v === null ? "Indeterminate" : `${v}%`),
          LinearProgress(h, { key: id, label: `Linear ${variant} ${thickness}dp`, value: v, variant, thickness })
        )
    const circular = (variant: ProgressVariant, thickness: ProgressThickness, v: number | null, id: string) =>
      h.div
        .key(id)
        .attr("data-demo", id)
        .style({
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          minWidth: "64px"
        })
        .children(
          CircularProgress(h, { key: id, label: `Circular ${variant} ${thickness}dp`, value: v, variant, thickness }),
          caption(h, v === null ? "Indeterminate" : `${v}%`)
        )
    return DemoPage(h, { title: "Progress indicators" }).children(
      DemoSection(h, {
        title: "Interactive",
        id: "progress-interactive",
        children: [
          h.div
            .key("controls")
            .style({ display: "flex", flexWrap: "wrap", gap: "8px", width: "100%" })
            .children(
              Button(h, { label: "0%", color: "outlined", onPress: ProgressDemoMessage.ClickedSet({ value: 0 }) }),
              Button(h, { label: "−10%", color: "tonal", onPress: ProgressDemoMessage.ClickedStep({ by: -10 }) }),
              Button(h, { label: "−1%", color: "tonal", onPress: ProgressDemoMessage.ClickedStep({ by: -1 }) }),
              Button(h, { label: "+1%", color: "tonal", onPress: ProgressDemoMessage.ClickedStep({ by: 1 }) }),
              Button(h, { label: "+10%", color: "tonal", onPress: ProgressDemoMessage.ClickedStep({ by: 10 }) }),
              Button(h, { label: "100%", color: "outlined", onPress: ProgressDemoMessage.ClickedSet({ value: 100 }) }),
              Button(h, {
                label: model.indeterminate ? "Determinate" : "Indeterminate",
                color: "text",
                onPress: ProgressDemoMessage.ToggledIndeterminate()
              }),
              h.output
                .class(className("bodyLarge"))
                .style({ alignSelf: "center" })
                .children(model.indeterminate ? "Indeterminate" : `${model.value}%`)
            ),
          ...variants.flatMap((variant) =>
            thicknesses.map((thickness) => linear(variant, thickness, value, `live-linear-${variant}-${thickness}`))
          ),
          ...variants.flatMap((variant) =>
            thicknesses.map((thickness) => circular(variant, thickness, value, `live-circular-${variant}-${thickness}`))
          )
        ]
      }),
      ...variants.flatMap((variant) =>
        thicknesses.map((thickness) =>
          DemoSection(h, {
            title: `Linear · ${variant} · ${thickness}dp`,
            id: `progress-linear-${variant}-${thickness}`,
            children: [
              ...linearValues.map((v) => linear(variant, thickness, v, `linear-${variant}-${thickness}-${v}`)),
              linear(variant, thickness, null, `linear-${variant}-${thickness}-indeterminate`)
            ]
          })
        )
      ),
      ...variants.flatMap((variant) =>
        thicknesses.map((thickness) =>
          DemoSection(h, {
            title: `Circular · ${variant} · ${thickness}dp`,
            id: `progress-circular-${variant}-${thickness}`,
            children: [
              ...circularValues.map((v) => circular(variant, thickness, v, `circular-${variant}-${thickness}-${v}`)),
              circular(variant, thickness, null, `circular-${variant}-${thickness}-indeterminate`)
            ]
          })
        )
      ),
      DemoSection(h, {
        title: "Options",
        id: "progress-options",
        children: [
          h.div
            .key("no-stop")
            .attr("data-demo", "linear-no-stop")
            .style({ width: "404px" })
            .children(
              caption(h, "No stop indicator"),
              LinearProgress(h, { key: "no-stop", label: "No stop indicator", value: 50, stopIndicator: false })
            ),
          h.div
            .key("no-track")
            .attr("data-demo", "circular-no-track")
            .style({
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px"
            })
            .children(
              CircularProgress(h, { key: "no-track", label: "No track", value: null, showTrack: false }),
              caption(h, "No track")
            ),
          h.div
            .key("value-text")
            .attr("data-demo", "value-text")
            .style({ width: "404px" })
            .children(
              caption(h, "3 of 5 files"),
              LinearProgress(h, {
                key: "value-text",
                label: "Copying files",
                value: 3,
                max: 5,
                valueText: "3 of 5 files",
                variant: "wavy"
              })
            )
        ]
      })
    )
  }
})
