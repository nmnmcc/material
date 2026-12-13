import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { clipPath, type ShapeName } from "@nmnmcc/material/Shapes"

const avatars: ReadonlyArray<readonly [ShapeName, string]> = [
  ["cookie9Sided", "var(--md-sys-color-primary-container)"],
  ["arch", "var(--md-sys-color-tertiary-container)"],
  ["pentagon", "var(--md-sys-color-secondary-container)"]
]

// `clipPath` gives a CSS clip-path in pixels: give it the element's size.
export const Example = Html.component({
  name: "ShapeClip",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      avatars.map(([shape, background]) =>
        h.div.key(shape).style({
          width: "72px",
          height: "72px",
          background: `linear-gradient(135deg, ${background}, var(--md-sys-color-primary))`,
          clipPath: clipPath(shape, 72, 72)
        })
      )
    )
})
