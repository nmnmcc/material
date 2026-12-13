/**
 * Switch: turns one setting on or off, on the kit `Switch`.
 *
 * @see https://m3.material.io/components/switch/specs
 *
 * **Anatomy** A `<button role="switch">` track holding the 40dp state layer
 * and the handle, a 28dp disc scaled to size. With `label`, a `<label>` with
 * the text before the track.
 *
 * **Behaviour** The caller owns `checked` and stores what `onToggle` reports,
 * from a press, a key or a drag of the handle. A changed `checked` sends the
 * handle across, stretching as it goes, as in the spec's video.
 *
 * **Accessibility** Named by `label` or `ariaLabel`. Space and Enter toggle
 * it. The touch target is 48dp tall.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Switch } from "@nmnmcc/material/Switch"
 *
 * const SettingsMessage = UiSchema.TaggedEnum({ ToggledWifi: { on: Schema.Boolean } })
 *
 * export const Settings = Html.component({
 *   name: "Settings",
 *   model: Schema.Struct({ wifi: Schema.Boolean }),
 *   message: SettingsMessage
 * }).make({
 *   init: () => ({ wifi: true }),
 *   update: { ToggledWifi: ($, { on }) => $.evolve({ wifi: on }) },
 *   view: (h, model) =>
 *     Switch(h, {
 *       label: "Wi-Fi",
 *       checked: model.wifi,
 *       icons: "both",
 *       onToggle: (on) => SettingsMessage.ToggledWifi({ on })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Option, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Switch as KitSwitch } from "effect/ui/kit"
import { Icon, type IconInput, IconSource } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * Which icons the handle shows: none, only while on, or in both states.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SwitchIcons = Schema.Literals(["none", "selected", "both"])

/**
 * Which icons the switch handle shows: none, only while on, or both.
 *
 * @category models
 * @since 0.1.0
 */
export type SwitchIcons = typeof SwitchIcons.Type

/**
 * What a switch takes.
 *
 * - `key`: tells a view's switches apart. `id`, `name`, `label` or
 *   `ariaLabel` stand in for it; without any, pass one for every switch but
 *   the only one, or the view fails.
 * - `ariaLabel`: names a switch that has no `label`.
 * - `icons`: which states show an icon; `selectedIcon` and `unselectedIcon`
 *   swap the glyphs.
 *
 * @category models
 * @since 0.1.0
 */
export interface SwitchOptions<M> {
  readonly key?: string | undefined
  readonly checked: boolean
  readonly label?: string | undefined
  readonly ariaLabel?: string | undefined
  readonly id?: string | undefined
  readonly icons?: SwitchIcons | undefined
  readonly selectedIcon?: IconInput | undefined
  readonly unselectedIcon?: IconInput | undefined
  readonly disabled?: boolean | undefined
  readonly readOnly?: boolean | undefined
  readonly required?: boolean | undefined
  readonly name?: string | undefined
  readonly value?: string | undefined
  readonly uncheckedValue?: string | undefined
  readonly onToggle?: ((checked: boolean) => M) | undefined
}

// How far the handle box travels, and how far a press moves before it drags.
const TRAVEL = 20
const SLOP = 4

const IconProp = Schema.Union([Schema.String, IconSource])

const Props = Schema.Struct({
  checked: Schema.Boolean,
  label: Schema.optional(Schema.String),
  ariaLabel: Schema.optional(Schema.String),
  id: Schema.optional(Schema.String),
  icons: Schema.optional(SwitchIcons),
  selectedIcon: Schema.optional(IconProp),
  unselectedIcon: Schema.optional(IconProp),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  name: Schema.optional(Schema.String),
  value: Schema.optional(Schema.String),
  uncheckedValue: Schema.optional(Schema.String),
  draggable: Schema.Boolean
})

const Box = Schema.Struct({ left: Schema.Finite, width: Schema.Finite })

const Model = Schema.Struct({
  // Which way the handle is going, while it goes.
  travel: Schema.NullOr(Schema.Literals(["on", "off"])),
  // Counts the travels, so that an earlier one ending doesn't stop a later.
  moves: Schema.Finite,
  press: Schema.NullOr(Schema.Struct({ pointerId: Schema.Finite, x: Schema.Finite })),
  track: Schema.NullOr(Box),
  handle: Schema.NullOr(Box),
  // The handle's place along its travel while dragged, from the off end.
  position: Schema.NullOr(Schema.Finite),
  // A drag ended and the click it causes is still to come.
  dragged: Schema.Boolean
})

const Message = UiSchema.TaggedEnum({
  ChangedChecked: { checked: Schema.Boolean },
  EndedTravel: { move: Schema.Finite },
  ClickedControl: { checked: Schema.Boolean },
  PressedPointer: { pointerId: Schema.Finite, x: Schema.Finite, button: Schema.Finite },
  MeasuredTrack: { box: Schema.NullOr(Box) },
  MeasuredHandle: { box: Schema.NullOr(Box) },
  MovedPointer: { pointerId: Schema.Finite, x: Schema.Finite },
  ReleasedPointer: { pointerId: Schema.Finite },
  CancelledPointer: { pointerId: Schema.Finite },
  SettledDrag: {}
})

const Events = UiSchema.TaggedEnum({ Toggled: { checked: Schema.Boolean } })

const Track = Html.ref("Switch.track", "button")
const HandleBox = Html.ref("Switch.handle", "span")

const rest = { press: null, track: null, handle: null, position: null }

const SwitchView = Html.component({
  name: "Switch",
  props: Props,
  model: Model,
  message: Message,
  events: Events
}).make({
  init: () => ({ ...rest, travel: null, moves: 0, dragged: false }),
  onPropsChange: (props, previous) =>
    props.checked === previous.checked ? undefined : Message.ChangedChecked({ checked: props.checked }),
  update: {
    ChangedChecked: ($, { checked }) => {
      const move = $.model.moves + 1
      return $.set({ ...$.model, travel: checked ? "on" : "off", moves: move }).run(
        HtmlCommand.waitForAnimations(Track, () => Message.EndedTravel({ move }))
      )
    },
    EndedTravel: ($, { move }) => (move === $.model.moves ? $.evolve({ travel: () => null }) : $.model),
    ClickedControl: ($, { checked }) => ($.model.dragged ? $.model : $.emit(Events.Toggled({ checked }))),
    PressedPointer: ($, { button, pointerId, x }) =>
      button !== 0 || !$.props.draggable
        ? $.model
        : $.set({ ...$.model, ...rest, press: { pointerId, x }, dragged: false })
            .run(HtmlCommand.measure(Track, (rect) => Message.MeasuredTrack({ box: Option.getOrNull(rect) })))
            .run(HtmlCommand.measure(HandleBox, (rect) => Message.MeasuredHandle({ box: Option.getOrNull(rect) }))),
    MeasuredTrack: ($, { box }) => $.evolve({ track: () => box }),
    MeasuredHandle: ($, { box }) => $.evolve({ handle: () => box }),
    MovedPointer: ($, { pointerId, x }) => {
      const { handle, position, press, track } = $.model
      if (press?.pointerId !== pointerId) return $.model
      // The off handle sits left of the centre, unless the track reads right to left.
      const rtl =
        track !== null &&
        handle !== null &&
        handle.left + handle.width / 2 > track.left + track.width / 2 !== $.props.checked
      const distance = (x - press.x) * (rtl ? -1 : 1)
      if (position === null && Math.abs(distance) < SLOP) return $.model
      const from = $.props.checked ? TRAVEL : 0
      return $.evolve({ position: () => Math.min(TRAVEL, Math.max(0, from + distance)) })
    },
    ReleasedPointer: ($, { pointerId }) => {
      const { position, press } = $.model
      if (press?.pointerId !== pointerId) return $.model
      if (position === null) return $.set({ ...$.model, ...rest })
      const checked = position > TRAVEL / 2
      const next = $.set({ ...$.model, ...rest, dragged: true }).run(
        HtmlCommand.waitForPaint(() => Message.SettledDrag())
      )
      return checked === $.props.checked ? next : next.emit(Events.Toggled({ checked }))
    },
    CancelledPointer: ($, { pointerId }) =>
      $.model.press?.pointerId === pointerId ? $.set({ ...$.model, ...rest }) : $.model,
    SettledDrag: ($) => $.evolve({ dragged: () => false })
  },
  view: (h, model) => {
    const props = h.props
    const icons = props.icons ?? "none"
    return KitSwitch(h, {
      props: {
        checked: props.checked,
        disabled: props.disabled,
        readOnly: props.readOnly,
        required: props.required,
        name: props.name,
        value: props.value,
        uncheckedValue: props.uncheckedValue
      },
      onToggle: ({ checked }) => Message.ClickedControl({ checked }),
      view: (parts) => {
        const control = parts.root(
          h.button
            .ref(Track)
            .class("md-switch", "md-interactive", `md-switch--icons-${icons}`)
            .attrs({
              id: props.id,
              "aria-label": props.ariaLabel,
              "data-travel": model.travel ?? undefined,
              "data-dragging": model.position === null ? undefined : ""
            })
            .style(model.position === null ? {} : { "--_handle-start": `${model.position - 4}px` })
            .children(
              // The handle's 40dp box: the ripple's control, so the ripple
              // grows inside the state layer around the handle. The touch
              // target inside it reaches over the whole track.
              // The drag is followed here, where the captured events still reach
              // the ripple and, through the click, the button.
              h.span
                .ref(HandleBox)
                .class("md-switch__handle-container")
                .on("pointerdown", ({ button, pointerId, x }) => Message.PressedPointer({ button, pointerId, x }), {
                  capturePointer: true
                })
                .on("pointermove", ({ pointerId, x }) => Message.MovedPointer({ pointerId, x }))
                .on("pointerup", ({ pointerId }) => Message.ReleasedPointer({ pointerId }))
                .on("pointercancel", ({ pointerId }) => Message.CancelledPointer({ pointerId }))
                .children(
                  Ripple(h),
                  TouchTarget(h),
                  parts
                    .thumb(h.span.class("md-switch__handle"))
                    .children(
                      icons === "none"
                        ? null
                        : Icon(h, props.selectedIcon ?? "check").class("md-switch__icon", "md-switch__icon--selected"),
                      icons === "both"
                        ? Icon(h, props.unselectedIcon ?? "close").class(
                            "md-switch__icon",
                            "md-switch__icon--unselected"
                          )
                        : null
                    )
                )
            )
        )
        return props.label === undefined
          ? control
          : h.label
              .class("md-switch-field")
              .attr("data-disabled", parts.disabled ? "" : undefined)
              .children(h.span.class("md-switch-field__label").children(props.label), control)
      }
    })
  }
})

/**
 * A switch.
 *
 * @category components
 * @since 0.1.0
 */
export const Switch = <M>(h: Html.H<M>, options: SwitchOptions<M>) => {
  const { key, onToggle, ...props } = options
  // Sibling instances need keys; a switch's name tells them apart well enough.
  const identity = key ?? props.id ?? props.name ?? props.label ?? props.ariaLabel
  return SwitchView(h, {
    key: identity,
    props: { ...props, draggable: onToggle !== undefined && props.disabled !== true && props.readOnly !== true },
    onEmit: { Toggled: ({ checked }) => onToggle?.(checked) }
  })
}
