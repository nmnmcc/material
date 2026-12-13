/**
 * Typography: the fifteen roles of the type scale and their emphasized styles.
 *
 * @see https://m3.material.io/styles/typography/type-scale-tokens
 *
 * **Anatomy** `scale` holds the static-font values of `md.sys.typescale`;
 * each role has a CSS class.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { className } from "@nmnmcc/material/Typography"
 *
 * export const Heading = Html.component({ name: "Heading", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) => h.h1.class(className("headlineLarge", true)).children("Inbox")
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"

/**
 * The fifteen roles of the type scale.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TypeRole = Schema.Literals([
  "displayLarge",
  "displayMedium",
  "displaySmall",
  "headlineLarge",
  "headlineMedium",
  "headlineSmall",
  "titleLarge",
  "titleMedium",
  "titleSmall",
  "bodyLarge",
  "bodyMedium",
  "bodySmall",
  "labelLarge",
  "labelMedium",
  "labelSmall"
])

/**
 * A role of the type scale, such as `bodyLarge`.
 *
 * @category models
 * @since 0.1.0
 */
export type TypeRole = typeof TypeRole.Type

/**
 * One style: font family token (`brand` or `plain`), weight, size, line
 * height and tracking in CSS pixels, and the weight of its emphasized
 * variant.
 *
 * @category models
 * @since 0.1.0
 */
export interface TypeStyle {
  readonly font: "brand" | "plain"
  readonly weight: number
  readonly emphasizedWeight: number
  readonly size: number
  readonly lineHeight: number
  readonly tracking: number
}

const regular = 400
const medium = 500
const bold = 700

/**
 * The type scale. Emphasized styles keep size, line height and tracking.
 *
 * @category tokens
 * @since 0.1.0
 */
export const scale: { readonly [R in TypeRole]: TypeStyle } = {
  displayLarge: { font: "brand", weight: regular, emphasizedWeight: medium, size: 57, lineHeight: 64, tracking: -0.25 },
  displayMedium: { font: "brand", weight: regular, emphasizedWeight: medium, size: 45, lineHeight: 52, tracking: 0 },
  displaySmall: { font: "brand", weight: regular, emphasizedWeight: medium, size: 36, lineHeight: 44, tracking: 0 },
  headlineLarge: { font: "brand", weight: regular, emphasizedWeight: medium, size: 32, lineHeight: 40, tracking: 0 },
  headlineMedium: { font: "brand", weight: regular, emphasizedWeight: medium, size: 28, lineHeight: 36, tracking: 0 },
  headlineSmall: { font: "brand", weight: regular, emphasizedWeight: medium, size: 24, lineHeight: 32, tracking: 0 },
  titleLarge: { font: "brand", weight: regular, emphasizedWeight: medium, size: 22, lineHeight: 28, tracking: 0 },
  titleMedium: { font: "plain", weight: medium, emphasizedWeight: bold, size: 16, lineHeight: 24, tracking: 0.15 },
  titleSmall: { font: "plain", weight: medium, emphasizedWeight: bold, size: 14, lineHeight: 20, tracking: 0.1 },
  bodyLarge: { font: "plain", weight: regular, emphasizedWeight: medium, size: 16, lineHeight: 24, tracking: 0.5 },
  bodyMedium: { font: "plain", weight: regular, emphasizedWeight: medium, size: 14, lineHeight: 20, tracking: 0.25 },
  bodySmall: { font: "plain", weight: regular, emphasizedWeight: medium, size: 12, lineHeight: 16, tracking: 0.4 },
  labelLarge: { font: "plain", weight: medium, emphasizedWeight: bold, size: 14, lineHeight: 20, tracking: 0.1 },
  labelMedium: { font: "plain", weight: medium, emphasizedWeight: bold, size: 12, lineHeight: 16, tracking: 0.5 },
  labelSmall: { font: "plain", weight: medium, emphasizedWeight: bold, size: 11, lineHeight: 16, tracking: 0.5 }
}

/**
 * The class that sets a role on an element, `md-typescale-body-large`, with
 * `-emphasized` for its emphasized variant.
 *
 * @category utils
 * @since 0.1.0
 */
export const className = (role: TypeRole, emphasized = false): string =>
  `md-typescale-${role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}${emphasized ? "-emphasized" : ""}`
