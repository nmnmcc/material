/**
 * Sliders: standard, centered and range, in five sizes, horizontal or
 * vertical.
 *
 * @see https://m3.material.io/components/sliders/specs
 *
 * **Anatomy** A `role="group"` root; a control that takes presses; track
 * segments with stop indicators and, on a standard slider of size M and up,
 * an inset icon; and per value a handle holding the range input and the value
 * indicator.
 *
 * **Behaviour** The caller owns the value. The kit's `Slider` owns pointer
 * and keys, reporting `onMove` during a change and `onCommit` after it. A
 * handle narrows while pressed or focused from the keyboard.
 *
 * **Accessibility** Each handle is a native range input: arrows; Page Up and
 * Down, or Space or Shift with an arrow, for a larger step; Home and End.
 *
 * **Deviations** With the keyboard the value indicator sits 6dp up, clear of the focus ring.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Slider } from "@nmnmcc/material/Slider"
 *
 * const PlayerMessage = UiSchema.TaggedEnum({ MovedVolume: { volume: Schema.Number } })
 *
 * export const Player = Html.component({
 *   name: "Player",
 *   model: Schema.Struct({ volume: Schema.Number }),
 *   message: PlayerMessage
 * }).make({
 *   init: () => ({ volume: 50 }),
 *   update: { MovedVolume: ($, { volume }) => $.evolve({ volume }) },
 *   view: (h, model) =>
 *     Slider(h, {
 *       key: "volume",
 *       label: "Volume",
 *       icon: "volume_up",
 *       size: "medium",
 *       value: model.volume,
 *       onMove: (volume) => PlayerMessage.MovedVolume({ volume })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider as KitSlider, SliderProps } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { TouchTarget } from "../../Ripple.ts"

/**
 * The sizes: tracks 16, 24, 40, 56 and 96dp thick.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SliderSize = Schema.Literals(["extraSmall", "small", "medium", "large", "extraLarge"])

/**
 * A track thickness, from 16dp (`extraSmall`) to 96dp (`extraLarge`).
 *
 * @category models
 * @since 0.1.0
 */
export type SliderSize = typeof SliderSize.Type

/**
 * Horizontal sliders grow from the inline start; vertical ones from the
 * bottom.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SliderOrientation = Schema.Literals(["horizontal", "vertical"])

/**
 * The axis a slider's track runs along.
 *
 * @category models
 * @since 0.1.0
 */
export type SliderOrientation = typeof SliderOrientation.Type

/**
 * What every slider takes.
 *
 * - `key`: names the slider's instance among its siblings, since the kit's
 *   slider keeps the pressed and focused handle. Use a stable name.
 * - `min`, `max`: the range, `0` and `100` by default.
 * - `step`: `1` by default; values land on multiples of it from `min`.
 * - `largeStep`: what Page Up, Page Down and Shift with an arrow move by,
 *   `10` by default.
 * - `stops`: draws a stop at every step, for a discrete slider.
 * - `valueIndicator`: shows the value above the handle while it is dragged
 *   or has keyboard focus.
 * - `valueText`: the text of a value, for the value indicator and for
 *   screen readers (`aria-valuetext`). The number by default.
 * - `disabled`: the slider is shown disabled and sends nothing.
 * - `name`: the form field name of each handle's input.
 *
 * @category models
 * @since 0.1.0
 */
export interface SliderBaseOptions {
  readonly key: string
  readonly size?: SliderSize | undefined
  readonly orientation?: SliderOrientation | undefined
  readonly min?: number | undefined
  readonly max?: number | undefined
  readonly step?: number | undefined
  readonly largeStep?: number | undefined
  readonly stops?: boolean | undefined
  readonly valueIndicator?: boolean | undefined
  readonly valueText?: ((value: number) => string) | undefined
  readonly disabled?: boolean | undefined
  readonly name?: string | undefined
}

/**
 * A slider with one handle.
 *
 * - `label`: the accessible name of the handle.
 * - `value`: the current value, which the caller stores from `onMove`.
 * - `onMove`: the value the user moves to, for each step of a drag and
 *   each key.
 * - `onCommit`: the value once a drag or key press is done.
 *
 * @category models
 * @since 0.1.0
 */
export interface SingleSliderOptions<M> extends SliderBaseOptions {
  readonly label: string
  readonly value: number
  readonly onMove?: ((value: number) => M) | undefined
  readonly onCommit?: ((value: number) => M) | undefined
}

/**
 * A standard slider's options: a single slider's, and `icon`, an inset icon
 * at the start of the track for the medium, large and extra large sizes.
 * The smaller sizes have no room for it and leave it out.
 *
 * @category models
 * @since 0.1.0
 */
export interface SliderOptions<M> extends SingleSliderOptions<M> {
  readonly icon?: IconInput | undefined
}

/**
 * A range slider's options.
 *
 * - `label`: the accessible name of the group of both handles.
 * - `handleLabels`: the names of the start and end handles,
 *   `["Minimum", "Maximum"]` by default.
 * - `value`: the start and end values.
 * - `minStepsBetweenValues`: how many steps apart the handles stay, `0`
 *   by default.
 *
 * @category models
 * @since 0.1.0
 */
export interface RangeSliderOptions<M> extends SliderBaseOptions {
  readonly label: string
  readonly handleLabels?: readonly [string, string] | undefined
  readonly value: readonly [number, number]
  readonly minStepsBetweenValues?: number | undefined
  readonly onMove?: ((value: readonly [number, number]) => M) | undefined
  readonly onCommit?: ((value: readonly [number, number]) => M) | undefined
}

// ---------------------------------------------------------------------------
// The kit's slider, with Space as a second Shift
// ---------------------------------------------------------------------------

const Values = Schema.Union([Schema.Finite, Schema.Array(Schema.Finite)])

const SliderControlMessage = UiSchema.TaggedEnum({
  PressedSpace: {},
  ReleasedSpace: {},
  MovedThumbs: { value: Values },
  CommittedThumbs: { value: Values }
})

const SliderControlEvents = UiSchema.TaggedEnum({
  Moved: { value: Values },
  Committed: { value: Values }
})

/** The value a large step from `current`, on the side the kit's small step went, as Shift lands. */
const largeStepOf = (props: SliderProps, stepped: number | readonly number[]) => {
  const min = props.min ?? 0
  const max = props.max ?? 100
  const step = props.step ?? 1
  const decimals = Math.max(...[step, min].map((n) => String(n).split(".")[1]?.length ?? 0))
  const onGrid = (value: number) => Number((Math.round((value - min) / step) * step + min).toFixed(decimals))
  const current = typeof props.value === "number" ? [props.value] : props.value
  const next = typeof stepped === "number" ? [stepped] : stepped
  const gap = Math.ceil(props.minStepsBetweenValues ?? 0) * step
  const moved = next.map((value, i) => {
    const from = onGrid(current[i] ?? min)
    if (value === from) return value
    const to = onGrid(from + Math.sign(value - from) * (props.largeStep ?? 10))
    const low = i === 0 ? min : (current[i - 1] ?? min) + gap
    const high = i === next.length - 1 ? onGrid(max) : (current[i + 1] ?? max) - gap
    return Math.min(Math.max(to, low), high)
  })
  return typeof stepped === "number" ? moved[0]! : moved
}

/**
 * The kit's slider, which also takes its larger step for an arrow pressed
 * while Space is held: it knows only Shift, so what it asks for then is
 * widened on the way out. `keys` goes on each handle's input.
 */
const SliderControl = Html.component({
  name: "SliderControl",
  props: SliderProps,
  // While Space is held, `moved` is what the last arrow asked for, to commit.
  model: Schema.Struct({ space: Schema.Boolean, moved: Schema.NullOr(Values) }),
  message: SliderControlMessage,
  events: SliderControlEvents
}).make({
  init: () => ({ space: false, moved: null }),
  update: {
    PressedSpace: ($) => $.evolve({ space: () => true }),
    ReleasedSpace: ($) => $.set({ space: false, moved: null }),
    MovedThumbs: ($, { value }) => {
      if (!$.model.space) return $.emit(SliderControlEvents.Moved({ value }))
      const moved = largeStepOf($.props, value)
      return $.set({ space: true, moved }).emit(SliderControlEvents.Moved({ value: moved }))
    },
    CommittedThumbs: ($, { value }) => $.emit(SliderControlEvents.Committed({ value: $.model.moved ?? value }))
  },
  parts: (p) =>
    p.child(KitSlider, {
      props: p.props,
      onEmit: (event) =>
        event._tag === "Moved"
          ? SliderControlMessage.MovedThumbs({ value: event.value })
          : SliderControlMessage.CommittedThumbs({ value: event.value }),
      parts: (slider) => ({
        ...slider,
        keys: p.part("input", (input) =>
          input
            .on("keydown", ({ key }) => (key === " " ? SliderControlMessage.PressedSpace() : undefined), {
              preventDefault: true
            })
            .on("keyup", ({ key }) => (key === " " ? SliderControlMessage.ReleasedSpace() : undefined))
            .on("blur", SliderControlMessage.ReleasedSpace())
        )
      })
    })
})

type Variant = "standard" | "centered" | "range"

const sizeClass: { readonly [S in SliderSize]: string } = {
  extraSmall: "md-slider--xs",
  small: "md-slider--s",
  medium: "md-slider--m",
  large: "md-slider--l",
  extraLarge: "md-slider--xl"
}

/** Where a value sits between `min` and `max`, from 0 to 1. */
const fractionOf = (value: number, min: number, max: number) =>
  max <= min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)))

/** A number for a CSS custom property, without floating-point dust. */
const css = (n: number) => String(Math.round(n * 1e5) / 1e5)

interface Drawing<M> {
  readonly variant: Variant
  readonly options: SliderBaseOptions
  readonly value: number | readonly number[]
  readonly groupLabel: string | undefined
  readonly handleLabels: ReadonlyArray<string>
  readonly icon: IconInput | undefined
  readonly minStepsBetweenValues?: number | undefined
  readonly onMove: ((values: ReadonlyArray<number>) => M | undefined) | undefined
  readonly onCommit: ((values: ReadonlyArray<number>) => M | undefined) | undefined
}

const valuesOf = (value: number | readonly number[]): ReadonlyArray<number> =>
  typeof value === "number" ? [value] : value

const draw = <M>(h: Html.H<M>, d: Drawing<M>) => {
  const { options } = d
  const min = options.min ?? 0
  const max = options.max ?? 100
  const step = options.step ?? 1
  const size = options.size ?? "extraSmall"
  const orientation = options.orientation ?? "horizontal"
  const text = options.valueText ?? ((value: number) => String(value))
  const steps = (max - min) / step
  const showStops = options.stops === true && Number.isFinite(steps) && steps >= 1
  const hasIcon =
    d.variant === "standard" && d.icon !== undefined && (size === "medium" || size === "large" || size === "extraLarge")
  const onMove = d.onMove
  const onCommit = d.onCommit
  return SliderControl(h, {
    key: options.key,
    props: {
      value: d.value,
      min,
      max,
      step,
      largeStep: options.largeStep,
      minStepsBetweenValues: d.minStepsBetweenValues,
      orientation,
      disabled: options.disabled === true
    },
    onEmit: {
      Moved: ({ value }) => onMove?.(valuesOf(value)),
      Committed: ({ value }) => onCommit?.(valuesOf(value))
    },
    view: (slider) => {
      const fractions = slider.values.map((value) => fractionOf(value, min, max))
      const handle = fractions[0] ?? 0
      // The active segment runs between p1 and p2. A standard slider's starts
      // at the slider's start; a centered one's at the middle.
      const [p1, p2] =
        d.variant === "range"
          ? [fractions[0] ?? 0, fractions[1] ?? 0]
          : d.variant === "centered"
            ? [Math.min(handle, 0.5), Math.max(handle, 0.5)]
            : [0, handle]
      const side = handle < 0.5 ? "before" : handle > 0.5 ? "after" : "at"
      const segment = (part: "start" | "active" | "end") =>
        h.span.class("md-slider__segment", `md-slider__segment--${part}`)
      const icon = () => h.span.class("md-slider__icon").children(Icon(h, d.icon ?? ""))
      return slider
        .root(
          h.div
            .class(
              "md-slider",
              `md-slider--${d.variant}`,
              sizeClass[size],
              showStops && "md-slider--stops",
              hasIcon && "md-slider--icon"
            )
            .attrs({
              "aria-label": d.groupLabel,
              "data-handle": d.variant === "centered" ? side : undefined
            })
            .style({
              "--_p1": css(p1),
              "--_p2": css(p2),
              "--_steps": showStops ? css(steps) : undefined
            })
        )
        .children(
          slider.control(h.div.class("md-slider__control")).children(
            slider
              .track(h.div.class("md-slider__track").attr("aria-hidden", "true"))
              .children(
                d.variant === "standard" ? null : segment("start"),
                slider.indicator(segment("active")).children(hasIcon ? icon() : null),
                segment("end").children(hasIcon ? icon() : null)
              ),
            ...slider.values.map((value, index) =>
              slider.thumb({
                index,
                element: h.div
                  .key(String(index))
                  .class("md-slider__handle", "md-focus-ring-within")
                  .attr("style", `--_p:${css(fractions[index] ?? 0)}`)
                  .children(
                    TouchTarget(h),
                    options.valueIndicator === true
                      ? h.span
                          .class("md-slider__value-indicator")
                          .attr("aria-hidden", "true")
                          .children(h.span.class("md-slider__value-text").children(text(value)))
                      : null
                  ),
                input: slider.keys(
                  h.input.attrs({
                    "aria-label": d.handleLabels[index],
                    "aria-valuetext": options.valueText === undefined ? undefined : text(value),
                    name: options.name
                  })
                )
              })
            )
          )
        )
    }
  })
}

/**
 * A standard slider: the active track grows from the start to the handle.
 *
 * @category components
 * @since 0.1.0
 */
export const Slider = <M>(h: Html.H<M>, options: SliderOptions<M>) => {
  const { onCommit, onMove } = options
  return draw(h, {
    variant: "standard",
    options,
    value: options.value,
    groupLabel: undefined,
    handleLabels: [options.label],
    icon: options.icon,
    onMove: onMove === undefined ? undefined : (values) => onMove(values[0] ?? 0),
    onCommit: onCommit === undefined ? undefined : (values) => onCommit(values[0] ?? 0)
  })
}

/**
 * A centered slider: the active track runs from the middle of the range to
 * the handle, for values either side of a default, such as a balance.
 *
 * @category components
 * @since 0.1.0
 */
export const CenteredSlider = <M>(h: Html.H<M>, options: SingleSliderOptions<M>) => {
  const { onCommit, onMove } = options
  return draw(h, {
    variant: "centered",
    options,
    value: options.value,
    groupLabel: undefined,
    handleLabels: [options.label],
    icon: undefined,
    onMove: onMove === undefined ? undefined : (values) => onMove(values[0] ?? 0),
    onCommit: onCommit === undefined ? undefined : (values) => onCommit(values[0] ?? 0)
  })
}

const pair = (values: ReadonlyArray<number>): readonly [number, number] => [values[0] ?? 0, values[1] ?? 0]

/**
 * A range slider: two handles, and the active track between them.
 *
 * @category components
 * @since 0.1.0
 */
export const RangeSlider = <M>(h: Html.H<M>, options: RangeSliderOptions<M>) => {
  const { onCommit, onMove } = options
  return draw(h, {
    variant: "range",
    options,
    value: options.value,
    groupLabel: options.label,
    handleLabels: options.handleLabels ?? ["Minimum", "Maximum"],
    icon: undefined,
    minStepsBetweenValues: options.minStepsBetweenValues,
    onMove: onMove === undefined ? undefined : (values) => onMove(pair(values)),
    onCommit: onCommit === undefined ? undefined : (values) => onCommit(pair(values))
  })
}
