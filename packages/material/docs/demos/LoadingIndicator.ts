import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { LoadingIndicator } from "@nmnmcc/material/LoadingIndicator"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const LoadingIndicatorDemoMessage = UiSchema.TaggedEnum({
  ClickedLess: {},
  ClickedMore: {},
  ToggledRefreshing: {}
})

const values = [0, 0.25, 0.5, 0.75, 1] as const
const step = 0.05

export const LoadingIndicatorDemo = Html.component({
  name: "LoadingIndicatorDemo",
  model: Schema.Struct({ progress: Schema.Finite, refreshing: Schema.Boolean }),
  message: LoadingIndicatorDemoMessage
}).make({
  init: () => ({ progress: 0.4, refreshing: false }),
  update: {
    ClickedLess: ($) => $.evolve({ progress: (p) => Math.max(0, Math.round((p - step) * 100) / 100) }),
    ClickedMore: ($) => $.evolve({ progress: (p) => Math.min(1, Math.round((p + step) * 100) / 100) }),
    ToggledRefreshing: ($) => $.evolve({ refreshing: (r) => !r })
  },
  view: (h, model) =>
    DemoPage(h, { title: "Loading indicator" }).children(
      DemoSection(h, {
        title: "Indeterminate",
        id: "loading-indeterminate",
        children: [
          LoadingIndicator(h).attrs({ "data-demo": "indeterminate" }),
          LoadingIndicator(h, { contained: true }).attrs({ "data-demo": "indeterminate-contained" })
        ]
      }),
      DemoSection(h, {
        title: "Determinate",
        id: "loading-determinate",
        children: [
          ...values.map((progress) =>
            LoadingIndicator(h, { progress }).attrs({ "data-demo": `determinate-${progress}` })
          ),
          ...values.map((progress) =>
            LoadingIndicator(h, { progress, contained: true }).attrs({
              "data-demo": `determinate-contained-${progress}`
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Driven by a value",
        id: "loading-driven",
        children: [
          LoadingIndicator(h, {
            progress: model.refreshing ? undefined : model.progress,
            label: "Pull to refresh"
          }).attrs({ "data-demo": "driven" }),
          LoadingIndicator(h, {
            progress: model.refreshing ? undefined : model.progress,
            contained: true,
            label: "Pull to refresh"
          }),
          Button(h, {
            label: "Less",
            icon: "remove",
            color: "tonal",
            disabled: model.progress <= 0,
            onPress: LoadingIndicatorDemoMessage.ClickedLess()
          }),
          Button(h, {
            label: "More",
            icon: "add",
            color: "tonal",
            disabled: model.progress >= 1,
            onPress: LoadingIndicatorDemoMessage.ClickedMore()
          }),
          h.output.class(className("bodyLarge")).children(`${Math.round(model.progress * 100)}%`),
          Button(h, {
            label: model.refreshing ? "Stop" : "Refresh",
            color: "text",
            onPress: LoadingIndicatorDemoMessage.ToggledRefreshing()
          })
        ]
      }),
      DemoSection(h, {
        title: "Enlarged, to show the morph",
        id: "loading-large",
        children: [
          LoadingIndicator(h).attrs({ "data-demo": "large" }).style({ "--md-loading-indicator-size": "144px" }),
          LoadingIndicator(h, { contained: true }).style({ "--md-loading-indicator-size": "144px" })
        ]
      })
    )
})
