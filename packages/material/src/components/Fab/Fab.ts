/**
 * Fab: floating action buttons and extended FABs in three sizes.
 *
 * @see https://m3.material.io/components/floating-action-button/specs
 * @see https://m3.material.io/components/extended-fab/specs
 *
 * **Anatomy** A `<button>` `.md-fab` holding the ripple, the icon and, when
 * extended, the label.
 *
 * **Behaviour** Stateless. The caller owns `expanded`: `false` closes the
 * label's width until the extended FAB is the FAB of its size.
 *
 * **Accessibility** A FAB is named by `ariaLabel`, an extended FAB by its
 * label, which stays in the accessibility tree while collapsed.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Fab } from "@nmnmcc/material/Fab"
 *
 * const InboxMessage = UiSchema.TaggedEnum({ ClickedCompose: {} })
 *
 * export const Inbox = Html.component({
 *   name: "Inbox",
 *   model: Schema.Struct({ composing: Schema.Boolean }),
 *   message: InboxMessage
 * }).make({
 *   init: () => ({ composing: false }),
 *   update: { ClickedCompose: ($) => $.evolve({ composing: true }) },
 *   view: (h) => Fab(h, { icon: "edit", ariaLabel: "Compose", onPress: InboxMessage.ClickedCompose() })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Button as KitButton } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * The colors: the container roles, the solid roles for more emphasis, and
 * `surface`, which the spec keeps but no longer recommends.
 *
 * @category schemas
 * @since 0.1.0
 */
export const FabColor = Schema.Literals([
  "primaryContainer",
  "secondaryContainer",
  "tertiaryContainer",
  "primary",
  "secondary",
  "tertiary",
  "surface"
])

/**
 * A FAB color role.
 *
 * @category models
 * @since 0.1.0
 */
export type FabColor = typeof FabColor.Type

/**
 * The FAB sizes: 40 (`small`, no longer recommended), 56 (`default`), 80
 * (`medium`) and 96dp (`large`).
 *
 * @category schemas
 * @since 0.1.0
 */
export const FabSize = Schema.Literals(["small", "default", "medium", "large"])

/**
 * A FAB size, from 40 to 96dp.
 *
 * @category models
 * @since 0.1.0
 */
export type FabSize = typeof FabSize.Type

/**
 * The extended FAB sizes: 56, 80 and 96dp tall. Collapsed, each is the FAB
 * of the same height.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ExtendedFabSize = Schema.Literals(["small", "medium", "large"])

/**
 * An extended FAB height: 56, 80 or 96dp.
 *
 * @category models
 * @since 0.1.0
 */
export type ExtendedFabSize = typeof ExtendedFabSize.Type

const colorClass: { readonly [C in FabColor]: string } = {
  primaryContainer: "md-fab--primary-container",
  secondaryContainer: "md-fab--secondary-container",
  tertiaryContainer: "md-fab--tertiary-container",
  primary: "md-fab--primary",
  secondary: "md-fab--secondary",
  tertiary: "md-fab--tertiary",
  surface: "md-fab--surface"
}

const fabSizeClass: { readonly [S in FabSize]: string } = {
  small: "md-fab--xs",
  default: "md-fab--s",
  medium: "md-fab--m",
  large: "md-fab--l"
}

const extendedSizeClass: { readonly [S in ExtendedFabSize]: string } = {
  small: "md-fab--s",
  medium: "md-fab--m",
  large: "md-fab--l"
}

/**
 * The class tokens of a FAB of this color and size, for components that
 * draw their own FAB element, such as the FAB menu.
 *
 * @category utils
 * @since 0.1.0
 */
export const fabClasses = (color: FabColor, size: FabSize) =>
  ["md-fab", "md-interactive", colorClass[color], fabSizeClass[size]] as const

/**
 * What a FAB takes.
 *
 * - `icon`: the icon.
 * - `filled`: the icon's FILL axis; `true` by default.
 * - `ariaLabel`: the accessible name, required: a FAB has no text.
 * - `color`: `primaryContainer` by default.
 * - `size`: `default` (56dp) by default.
 * - `onPress`: the message a press sends, by click, Space or Enter.
 * - `type`: `"submit"` or `"reset"` inside a form; `"button"` by default.
 *
 * @category models
 * @since 0.1.0
 */
export interface FabOptions<M> {
  readonly icon: IconInput
  readonly filled?: boolean | undefined
  readonly ariaLabel: string
  readonly color?: FabColor | undefined
  readonly size?: FabSize | undefined
  readonly onPress?: M | undefined
  readonly type?: "button" | "submit" | "reset" | undefined
}

/**
 * A floating action button: the screen's primary action, as an icon.
 *
 * @category components
 * @since 0.1.0
 */
export const Fab = <M>(h: Html.H<M>, options: FabOptions<M>) =>
  KitButton(h, { props: { type: options.type ?? "button" }, onPress: options.onPress })
    .class(...fabClasses(options.color ?? "primaryContainer", options.size ?? "default"))
    .attr("aria-label", options.ariaLabel)
    .children(
      Ripple(h),
      options.size === "small" ? TouchTarget(h) : null,
      Icon(h, options.icon, { filled: options.filled !== false }).class("md-fab__icon")
    )

/**
 * What an extended FAB takes.
 *
 * - `label`: the visible label, which is also the accessible name.
 * - `icon`: an optional leading icon. Only an extended FAB with an icon can
 *   collapse, so `expanded` comes with it.
 * - `expanded`: `true` by default; `false` collapses the button to the FAB
 *   of its size, animating the label's width.
 * - `color`: `primaryContainer` by default.
 * - `size`: `small` (56dp) by default.
 * - `filled`: the icon's FILL axis; `true` by default.
 *
 * @category models
 * @since 0.1.0
 */
export type ExtendedFabOptions<M> = {
  readonly label: string
  readonly filled?: boolean | undefined
  readonly color?: FabColor | undefined
  readonly size?: ExtendedFabSize | undefined
  readonly onPress?: M | undefined
  readonly type?: "button" | "submit" | "reset" | undefined
} & (
  | { readonly icon: IconInput; readonly expanded?: boolean | undefined }
  | { readonly icon?: undefined; readonly expanded?: true | undefined }
)

/**
 * An extended FAB: the primary action with a label, which can collapse to a
 * FAB with `expanded: false`.
 *
 * @category components
 * @since 0.1.0
 */
export const ExtendedFab = <M>(h: Html.H<M>, options: ExtendedFabOptions<M>) => {
  const collapsed = options.icon !== undefined && options.expanded === false
  return KitButton(h, { props: { type: options.type ?? "button" }, onPress: options.onPress })
    .class(
      "md-fab",
      "md-fab--extended",
      "md-interactive",
      colorClass[options.color ?? "primaryContainer"],
      extendedSizeClass[options.size ?? "small"]
    )
    .attrs({ "data-collapsed": collapsed ? "" : undefined })
    .children(
      Ripple(h),
      options.icon === undefined
        ? null
        : Icon(h, options.icon, { filled: options.filled !== false }).class("md-fab__icon"),
      h.span.class("md-fab__label-box").children(h.span.class("md-fab__label").children(options.label))
    )
}
