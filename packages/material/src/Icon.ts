/**
 * Icon: a Material Symbols glyph or custom SVG path at icon size.
 *
 * @see https://m3.material.io/styles/icons/overview
 *
 * **Anatomy** A `span.md-icon` holding the ligature name or an `<svg>`. Fill,
 * weight, grade and optical size are font axes, so filling an icon morphs it.
 *
 * **Accessibility** Hidden from assistive technology; the control around it
 * carries the name.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { Icon } from "@nmnmcc/material/Icon"
 *
 * export const Rating = Html.component({ name: "Rating", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) => h.p(Icon(h, "star", { filled: true }), " 4.8")
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { UiSchema } from "effect/ui"

/**
 * What an icon draws: a Material Symbols name, or an SVG path in a 24 × 24
 * view box.
 *
 * @category schemas
 * @since 0.1.0
 */
export const IconSource = UiSchema.TaggedEnum({
  Symbol: { name: Schema.String },
  Svg: { path: Schema.String, viewBox: Schema.optionalKey(Schema.String) }
})

/**
 * A Material Symbols name or an SVG path, tagged `Symbol` or `Svg`.
 *
 * @category models
 * @since 0.1.0
 */
export type IconSource = typeof IconSource.Type

/**
 * An icon: a Material Symbols name or an `IconSource`.
 *
 * @category models
 * @since 0.1.0
 */
export type IconInput = string | IconSource

/**
 * Options of an icon: `filled` sets the FILL axis.
 *
 * @category models
 * @since 0.1.0
 */
export interface IconOptions {
  readonly filled?: boolean | undefined
}

/**
 * A decorative icon, hidden from assistive technology: the control around it
 * carries the accessible name.
 *
 * @category components
 * @since 0.1.0
 */
export const Icon = <M>(h: Html.H<M>, icon: IconInput, options?: IconOptions) => {
  const base = h.span
    .class("md-icon")
    .attrs({ "aria-hidden": "true", "data-filled": options?.filled === true ? "" : undefined })
  if (typeof icon === "string") return base.attr("translate", "no").children(icon)
  return IconSource.match(icon, {
    Symbol: ({ name }) => base.attr("translate", "no").children(name),
    Svg: ({ path, viewBox }) =>
      base.children(
        h.svg.attrs({ viewBox: viewBox ?? "0 0 24 24", "aria-hidden": "true" }).children(h.path.attr("d", path))
      )
  })
}
