/**
 * Badge: a dot or a short count on a navigation item or icon.
 *
 * @see https://m3.material.io/components/badges/specs
 *
 * **Anatomy** A `<span>`: a 6dp dot, or a 16dp pill with up to four
 * characters. `BadgeAnchor` places it on an icon's upper trailing corner.
 *
 * **Behaviour** Stateless.
 *
 * **Accessibility** A badge adds to the name of the control around it: `label`
 * is read in place of the glyphs. Without it a large badge reads its text and
 * a small one is hidden.
 *
 * @example
 * ```ts
 * import { Badge, BadgeAnchor, badgeText } from "@nmnmcc/material/Badge"
 * import { Icon } from "@nmnmcc/material/Icon"
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 *
 * export const Inbox = Html.component({
 *   name: "Inbox",
 *   props: Schema.Struct({ unread: Schema.Number }),
 *   model: Schema.Null,
 *   message: Schema.Never
 * }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     BadgeAnchor(h, {
 *       badge: Badge(h, { value: h.props.unread, label: `${h.props.unread} unread` }),
 *       children: [Icon(h, "mail")]
 *     })
 * })
 *
 * console.log(badgeText(1200)) // "999+"
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/**
 * A dot, or a pill with a label.
 *
 * @category schemas
 * @since 0.1.0
 */
export const BadgeSize = Schema.Literals(["small", "large"])

/**
 * A badge size: `"small"` for a dot, `"large"` for a pill with text.
 *
 * @category models
 * @since 0.1.0
 */
export type BadgeSize = typeof BadgeSize.Type

/**
 * What a badge takes; without `value` it is small.
 *
 * - `value`: a count, or a text of at most four characters.
 * - `max`: counts above it show as `${max}+`; 999 by default.
 * - `label`: read by assistive technology in place of the glyphs.
 *
 * @category models
 * @since 0.1.0
 */
export interface BadgeOptions {
  readonly value?: number | string | undefined
  readonly max?: number | undefined
  readonly label?: string | undefined
}

/**
 * The text of a large badge.
 *
 * @category utils
 * @since 0.1.0
 */
export const badgeText = (value: number | string, max = 999): string =>
  typeof value === "number" ? (value > max ? `${max}+` : `${Math.max(0, Math.trunc(value))}`) : value

/**
 * A badge.
 *
 * @category components
 * @since 0.1.0
 */
export const Badge = <M>(h: Html.H<M>, options: BadgeOptions = {}) => {
  const { label, value } = options
  if (value === undefined) {
    const small = h.span.class("md-badge", "md-badge--small")
    return label === undefined
      ? small.attr("aria-hidden", "true")
      : small.children(h.span.class("md-visually-hidden").children(label))
  }
  const text = badgeText(value, options.max)
  const large = h.span.class("md-badge", "md-badge--large")
  return label === undefined
    ? large.children(text)
    : large.children(
        h.span.attr("aria-hidden", "true").children(text),
        h.span.class("md-visually-hidden").children(label)
      )
}

/**
 * Content with a badge placed on it, taking no space; `null` draws none.
 *
 * @category components
 * @since 0.1.0
 */
export const BadgeAnchor = <M, R = never>(
  h: Html.H<M>,
  options: { readonly badge: View.Content<M, R> | null; readonly children: View.Children<M, R> }
) => h.span.class("md-badge-anchor").children(options.children, options.badge)
