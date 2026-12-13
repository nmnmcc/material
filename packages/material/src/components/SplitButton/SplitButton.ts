/**
 * SplitButton: a leading action and a trailing button that opens a menu of
 * related actions.
 *
 * @see https://m3.material.io/components/split-button/specs
 *
 * **Anatomy** A `div.md-split-button` of two `.md-button`s 2dp apart, the
 * second with a chevron, and this library's `Menu` anchored to it.
 *
 * **Behaviour** Stateless: the caller owns `open` and stores what
 * `onOpenChange` asks for; `onPress` and `onPick` report actions. The inner
 * corners grow on hover and press; open, the trailing button is round.
 *
 * **Accessibility** The label names the leading button, `menuLabel` the
 * trailing one, which has `aria-haspopup` and `aria-expanded`. Menu keys are
 * the effect/ui `Menu`'s.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { SplitButton } from "@nmnmcc/material/SplitButton"
 *
 * const MailMessage = UiSchema.TaggedEnum({
 *   ClickedSend: {},
 *   ToggledSendMenu: { open: Schema.Boolean },
 *   PickedSendOption: { value: Schema.String }
 * })
 *
 * export const Compose = Html.component({
 *   name: "Compose",
 *   model: Schema.Struct({ menuOpen: Schema.Boolean, sent: Schema.Boolean }),
 *   message: MailMessage
 * }).make({
 *   init: () => ({ menuOpen: false, sent: false }),
 *   update: {
 *     ClickedSend: ($) => $.evolve({ sent: true }),
 *     ToggledSendMenu: ($, { open }) => $.evolve({ menuOpen: open }),
 *     PickedSendOption: ($) => $.evolve({ menuOpen: false })
 *   },
 *   view: (h, model) =>
 *     SplitButton(h, {
 *       label: "Send",
 *       icon: "send",
 *       onPress: MailMessage.ClickedSend(),
 *       menuLabel: "More send options",
 *       open: model.menuOpen,
 *       onOpenChange: (open) => MailMessage.ToggledSendMenu({ open }),
 *       items: [{ value: "schedule", label: "Schedule send", icon: "schedule" }],
 *       onPick: (value) => MailMessage.PickedSendOption({ value })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Button as KitButton } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Menu, MenuItem } from "../Menu/Menu.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * The color styles, by emphasis, as for the common button.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SplitButtonColor = Schema.Literals(["filled", "tonal", "elevated", "outlined"])

/**
 * The color style of both halves of a split button.
 *
 * @category models
 * @since 0.1.0
 */
export type SplitButtonColor = typeof SplitButtonColor.Type

/**
 * The sizes: 32, 40, 56, 96 and 136dp tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SplitButtonSize = Schema.Literals(["extraSmall", "small", "medium", "large", "extraLarge"])

/**
 * A height of the split button, from 32dp to 136dp.
 *
 * @category models
 * @since 0.1.0
 */
export type SplitButtonSize = typeof SplitButtonSize.Type

/**
 * One action of the menu: the value `onPick` reports, its label, an
 * optional leading Material Symbols icon, and whether it can be picked.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SplitButtonItem = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  icon: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean)
})

/**
 * One action in a split button's menu.
 *
 * @category models
 * @since 0.1.0
 */
export type SplitButtonItem = typeof SplitButtonItem.Type

/**
 * What a split button takes.
 *
 * - `key`: tells the menus of several split buttons in one view apart.
 * - `label`: the leading button's label, which is also its name.
 * - `icon`: an optional leading icon.
 * - `onPress`: the message a press on the leading button sends.
 * - `menuLabel`: the trailing button's accessible name, such as
 *   "More options". Required: the chevron has no text.
 * - `open`: whether the menu shows. The caller owns it.
 * - `onOpenChange`: what the menu asks for: `true` to open, `false` to
 *   close (Escape, Tab, a press outside, a pick).
 * - `items`: the menu's actions, in order.
 * - `onPick`: the message picking an item sends, from its value.
 * - `disabled`: both buttons are shown disabled and send nothing.
 *
 * @category models
 * @since 0.1.0
 */
export interface SplitButtonOptions<M> {
  readonly key?: string | undefined
  readonly label: string
  readonly icon?: IconInput | undefined
  readonly color?: SplitButtonColor | undefined
  readonly size?: SplitButtonSize | undefined
  readonly onPress?: M | undefined
  readonly menuLabel: string
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => M
  readonly items: ReadonlyArray<SplitButtonItem>
  readonly onPick: (value: string) => M
  readonly disabled?: boolean | undefined
}

const sizeClass: { readonly [S in SplitButtonSize]: string } = {
  extraSmall: "xs",
  small: "s",
  medium: "m",
  large: "l",
  extraLarge: "xl"
}

/**
 * A split button: a leading action and a trailing menu button.
 *
 * Returns the root builder, so the caller can chain attributes on it.
 *
 * @category components
 * @since 0.1.0
 */
export const SplitButton = <M>(h: Html.H<M>, options: SplitButtonOptions<M>) => {
  const size = options.size ?? "small"
  const color = options.color ?? "filled"
  const short = sizeClass[size]
  const touch = size === "extraSmall" || size === "small"
  const disabled = options.disabled === true
  const buttonClasses = ["md-button", "md-interactive", `md-button--${color}`, `md-button--${short}`] as const
  const onOpenChange = options.onOpenChange
  const onPick = options.onPick
  const leading = KitButton(h, {
    props: { disabled, type: "button" },
    onPress: options.onPress
  })
    .class(...buttonClasses, "md-split-button__leading")
    .children(
      Ripple(h),
      touch ? TouchTarget(h) : null,
      options.icon === undefined ? null : Icon(h, options.icon).class("md-button__icon"),
      h.span.class("md-button__label").children(options.label)
    )
  return h.div.class("md-split-button", `md-split-button--${short}`).children(
    leading,
    Menu(h, {
      key: options.key,
      props: {
        open: options.open,
        items: options.items.map(({ disabled: itemDisabled, label, value }) => ({
          value,
          label,
          disabled: itemDisabled
        })),
        disabled,
        // A menu button's menu, not a dialog: the page stays usable.
        modal: false,
        side: "bottom",
        align: "end",
        sideOffset: 4
      },
      onEmit: {
        RequestedOpen: () => onOpenChange(true),
        RequestedClose: () => onOpenChange(false),
        Picked: ({ value }) => onPick(value),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        // The trigger and the popover share a box that takes no part in
        // layout; the popover renders in the top layer.
        h.span.class("md-split-button__menu").children(
          menu.trigger({
            element: h.button
              .class(...buttonClasses, "md-split-button__trailing")
              .attr("aria-label", options.menuLabel)
              .children(
                Ripple(h),
                touch ? TouchTarget(h) : null,
                Icon(h, "keyboard_arrow_down").class("md-split-button__chevron")
              )
          }),
          menu.positioner(h.div).children(
            menu.popup(h.div).children(
              options.items.map((item) =>
                menu.item({
                  element: MenuItem(h, { label: item.label, leadingIcon: item.icon }),
                  value: item.value
                })
              )
            )
          )
        )
    })
  )
}
