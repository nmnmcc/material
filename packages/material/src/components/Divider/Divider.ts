/**
 * Divider: a thin line that groups content in lists and layouts.
 *
 * @see https://m3.material.io/components/divider/specs
 *
 * **Anatomy** A `<div>` line, full width, inset at its start or inset at both
 * ends. `--md-divider-inset` moves an inset to align with text.
 * `DividerSubhead` adds a label under the line.
 *
 * **Behaviour** Stateless.
 *
 * **Accessibility** The kit's `Separator` writes `role="separator"` and the
 * orientation; `decorative: true` gives `role="none"`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { Divider, DividerSubhead } from "@nmnmcc/material/Divider"
 *
 * export const Settings = Html.component({ name: "Settings", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     h.section.children(
 *       DividerSubhead(h, { label: "Account", level: 2 }),
 *       h.p.children("Signed in"),
 *       Divider(h, { inset: "middle" })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Separator } from "effect/ui/kit"
import { className } from "../../Typography.ts"

/**
 * The direction a divider runs in.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DividerOrientation = Schema.Literals(["horizontal", "vertical"])

/**
 * A divider direction: horizontal or vertical.
 *
 * @category models
 * @since 0.1.0
 */
export type DividerOrientation = typeof DividerOrientation.Type

/**
 * Full width, inset at the start, or inset at both ends.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DividerInset = Schema.Literals(["none", "inset", "middle"])

/**
 * A divider's inset: none, at the start, or at both ends.
 *
 * @category models
 * @since 0.1.0
 */
export type DividerInset = typeof DividerInset.Type

/**
 * What a divider takes.
 *
 * - `decorative`: a visual rule that isn't announced.
 *
 * @category models
 * @since 0.1.0
 */
export interface DividerOptions {
  readonly orientation?: DividerOrientation | undefined
  readonly inset?: DividerInset | undefined
  readonly decorative?: boolean | undefined
}

/**
 * A divider.
 *
 * @category components
 * @since 0.1.0
 */
export const Divider = <M>(h: Html.H<M>, options: DividerOptions = {}) => {
  const orientation = options.orientation ?? "horizontal"
  const inset = options.inset ?? "none"
  const element = h.div
    .class("md-divider", `md-divider--${orientation}`, inset !== "none" && `md-divider--${inset}`)
    .attr("role", options.decorative === true ? "none" : undefined)
  return Separator(h, { element, props: { orientation } })
}

/**
 * A divider with the name of the group that follows.
 *
 * - `level`: makes the subhead a heading of that level.
 *
 * @category components
 * @since 0.1.0
 */
export const DividerSubhead = <M>(
  h: Html.H<M>,
  options: { readonly label: string; readonly level?: 2 | 3 | 4 | 5 | 6 | undefined }
) =>
  h.div.class("md-divider-subhead").children(
    Divider(h),
    h.div
      .class("md-divider-subhead__label", className("titleSmall"))
      .attrs({
        role: options.level === undefined ? undefined : "heading",
        "aria-level": options.level === undefined ? undefined : `${options.level}`
      })
      .children(options.label)
  )
