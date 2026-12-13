import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { CenteredSlider, RangeSlider, Slider, type SliderSize } from "@nmnmcc/material/Slider"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const SlidersDemoMessage = UiSchema.TaggedEnum({
  MovedSlider: { id: Schema.String, value: Schema.Finite },
  MovedRange: { id: Schema.String, start: Schema.Finite, end: Schema.Finite }
})

const sizes: ReadonlyArray<readonly [SliderSize, string]> = [
  ["extraSmall", "XSmall"],
  ["small", "Small"],
  ["medium", "Medium"],
  ["large", "Large"],
  ["extraLarge", "XLarge"]
]

const iconSizes = sizes.filter(([size]) => size === "medium" || size === "large" || size === "extraLarge")

/** A 354dp wide frame with a caption, marked for the conformance specs. */
const Frame = <M, R>(h: Html.H<M>, demo: string, caption: string, slider: View.Content<M, R>) =>
  h.div
    .class("demo-column")
    .attrs({ "data-demo": demo })
    .style({ width: "354px", gap: "8px" })
    .children(slider, h.span.class(className("labelMedium")).children(caption))

/** A 300dp tall frame for a vertical slider. */
const Tall = <M, R>(h: Html.H<M>, demo: string, caption: string, slider: View.Content<M, R>) =>
  h.div
    .class("demo-column")
    .attrs({ "data-demo": demo })
    .style({ gap: "8px", alignItems: "center" })
    .children(
      h.div.style({ height: "300px" }).children(slider),
      h.span.class(className("labelMedium")).children(caption)
    )

const move = (id: string) => (value: number) => SlidersDemoMessage.MovedSlider({ id, value })

const moveRange =
  (id: string) =>
  ([start, end]: readonly [number, number]) =>
    SlidersDemoMessage.MovedRange({ id, start, end })

export const SlidersDemo = Html.component({
  name: "SlidersDemo",
  model: Schema.Struct({
    values: Schema.Record(Schema.String, Schema.Finite),
    ranges: Schema.Record(Schema.String, Schema.Tuple([Schema.Finite, Schema.Finite]))
  }),
  message: SlidersDemoMessage
}).make({
  init: () => ({ values: {}, ranges: {} }),
  update: {
    MovedSlider: ($, { id, value }) => $.evolve({ values: (values) => ({ ...values, [id]: value }) }),
    MovedRange: ($, { end, id, start }) =>
      $.evolve({ ranges: (ranges) => ({ ...ranges, [id]: [start, end] as const }) })
  },
  view: (h, model) => {
    const value = (id: string, initial: number) => model.values[id] ?? initial
    const range = (id: string, initial: readonly [number, number]) => model.ranges[id] ?? initial
    const standard = (
      id: string,
      size: SliderSize,
      options: {
        readonly initial?: number
        readonly icon?: string
        readonly stops?: boolean
        readonly valueIndicator?: boolean
        readonly disabled?: boolean
        readonly orientation?: "horizontal" | "vertical"
      } = {}
    ) =>
      Slider(h, {
        key: id,
        label: `Slider ${id}`,
        size,
        value: value(id, options.initial ?? 50),
        icon: options.icon,
        stops: options.stops,
        step: options.stops === true ? 10 : 1,
        valueIndicator: options.valueIndicator,
        disabled: options.disabled,
        orientation: options.orientation,
        onMove: move(id)
      })
    return DemoPage(h, { title: "Sliders" }).children(
      DemoSection(h, {
        title: "Standard",
        id: "slider-standard",
        children: sizes.map(([size, caption]) =>
          Frame(h, `standard-${size}`, caption, standard(`standard-${size}`, size))
        )
      }),
      DemoSection(h, {
        title: "Value indicator (drag or focus a handle)",
        children: sizes.map(([size, caption]) =>
          Frame(h, `indicator-${size}`, caption, standard(`indicator-${size}`, size, { valueIndicator: true }))
        )
      }),
      DemoSection(h, {
        title: "Stops",
        children: sizes.map(([size, caption]) =>
          Frame(
            h,
            `stops-${size}`,
            caption,
            standard(`stops-${size}`, size, { stops: true, valueIndicator: true, initial: 40 })
          )
        )
      }),
      DemoSection(h, {
        title: "Inset icon",
        children: [
          ...iconSizes.map(([size, caption]) =>
            Frame(h, `icon-${size}`, caption, standard(`icon-${size}`, size, { icon: "volume_up" }))
          ),
          ...iconSizes.map(([size, caption]) =>
            Frame(
              h,
              `icon-low-${size}`,
              `${caption}, near the start`,
              standard(`icon-low-${size}`, size, { icon: "volume_up", initial: 4 })
            )
          )
        ]
      }),
      DemoSection(h, {
        title: "Value 0 and 100",
        children: [
          Frame(h, "standard-min", "0", standard("standard-min", "extraSmall", { initial: 0 })),
          Frame(h, "standard-max", "100", standard("standard-max", "extraSmall", { initial: 100 })),
          Frame(
            h,
            "standard-min-m",
            "0, medium",
            standard("standard-min-m", "medium", { initial: 0, icon: "volume_up" })
          ),
          Frame(
            h,
            "standard-max-m",
            "100, medium",
            standard("standard-max-m", "medium", { initial: 100, icon: "volume_up" })
          )
        ]
      }),
      DemoSection(h, {
        title: "Disabled",
        children: [
          ...sizes.map(([size, caption]) =>
            Frame(h, `disabled-${size}`, caption, standard(`disabled-${size}`, size, { disabled: true }))
          ),
          Frame(
            h,
            "disabled-stops",
            "Stops",
            standard("disabled-stops", "small", { disabled: true, stops: true, initial: 40 })
          ),
          Frame(
            h,
            "disabled-icon",
            "Inset icon",
            standard("disabled-icon", "large", { disabled: true, icon: "volume_up" })
          ),
          Frame(
            h,
            "disabled-range",
            "Range",
            RangeSlider(h, { key: "disabled-range", label: "Disabled range", value: [20, 70], disabled: true })
          )
        ]
      }),
      DemoSection(h, {
        title: "Centered",
        id: "slider-centered",
        children: [
          ...sizes.map(([size, caption]) =>
            Frame(
              h,
              `centered-${size}`,
              caption,
              CenteredSlider(h, {
                key: `centered-${size}`,
                label: `Centered ${caption}`,
                size,
                min: -50,
                max: 50,
                value: value(`centered-${size}`, 25),
                valueIndicator: true,
                onMove: move(`centered-${size}`)
              })
            )
          ),
          Frame(
            h,
            "centered-before",
            "Below the middle, with stops",
            CenteredSlider(h, {
              key: "centered-before",
              label: "Centered below",
              size: "small",
              min: -50,
              max: 50,
              step: 10,
              stops: true,
              value: value("centered-before", -30),
              valueIndicator: true,
              onMove: move("centered-before")
            })
          ),
          Frame(
            h,
            "centered-middle",
            "At the middle",
            CenteredSlider(h, {
              key: "centered-middle",
              label: "Centered middle",
              min: -50,
              max: 50,
              value: value("centered-middle", 0),
              onMove: move("centered-middle")
            })
          ),
          Frame(
            h,
            "centered-disabled",
            "Disabled",
            CenteredSlider(h, {
              key: "centered-disabled",
              label: "Centered disabled",
              min: -50,
              max: 50,
              value: 20,
              disabled: true
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Range",
        id: "slider-range",
        children: [
          ...sizes.map(([size, caption]) =>
            Frame(
              h,
              `range-${size}`,
              caption,
              RangeSlider(h, {
                key: `range-${size}`,
                label: `Range ${caption}`,
                size,
                value: range(`range-${size}`, [25, 75]),
                valueIndicator: true,
                onMove: moveRange(`range-${size}`)
              })
            )
          ),
          Frame(
            h,
            "range-stops",
            "Stops, 10 apart",
            RangeSlider(h, {
              key: "range-stops",
              label: "Range with stops",
              size: "small",
              step: 10,
              stops: true,
              minStepsBetweenValues: 1,
              value: range("range-stops", [20, 60]),
              valueIndicator: true,
              onMove: moveRange("range-stops")
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Vertical",
        id: "slider-vertical",
        children: [
          ...sizes.map(([size, caption]) =>
            Tall(
              h,
              `vertical-${size}`,
              caption,
              standard(`vertical-${size}`, size, {
                orientation: "vertical",
                valueIndicator: true,
                ...(size === "medium" || size === "large" || size === "extraLarge" ? { icon: "volume_up" } : {})
              })
            )
          ),
          Tall(
            h,
            "vertical-stops",
            "Stops",
            standard("vertical-stops", "small", { orientation: "vertical", stops: true, initial: 30 })
          ),
          Tall(
            h,
            "vertical-centered",
            "Centered",
            CenteredSlider(h, {
              key: "vertical-centered",
              label: "Vertical centered",
              orientation: "vertical",
              size: "small",
              min: -50,
              max: 50,
              value: value("vertical-centered", 20),
              valueIndicator: true,
              onMove: move("vertical-centered")
            })
          ),
          Tall(
            h,
            "vertical-range",
            "Range",
            RangeSlider(h, {
              key: "vertical-range",
              label: "Vertical range",
              orientation: "vertical",
              size: "small",
              value: range("vertical-range", [30, 80]),
              valueIndicator: true,
              onMove: moveRange("vertical-range")
            })
          ),
          Tall(
            h,
            "vertical-disabled",
            "Disabled",
            standard("vertical-disabled", "medium", { orientation: "vertical", disabled: true, icon: "volume_up" })
          )
        ]
      })
    )
  }
})
