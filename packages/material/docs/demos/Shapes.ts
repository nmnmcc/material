import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { clipPath, MorphedShape, MorphingShape, Shape, ShapeName, shapeNames } from "@nmnmcc/material/Shapes"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ShapesDemoMessage = UiSchema.TaggedEnum({
  ClickedNextShape: {},
  ClickedPreviousShape: {}
})

/** The names the shapes are shown by. */
const kitNames: { readonly [S in ShapeName]: string } = {
  circle: "Circle",
  square: "Square",
  slanted: "Slanted",
  arch: "Arch",
  fan: "Fan",
  arrow: "Arrow",
  semiCircle: "Semicircle",
  oval: "Oval",
  pill: "Pill",
  triangle: "Triangle",
  diamond: "Diamond",
  clamShell: "Hexagon",
  pentagon: "Pentagon",
  gem: "Gem",
  verySunny: "Very sunny",
  sunny: "Sunny",
  cookie4Sided: "4-sided cookie",
  cookie6Sided: "6-sided cookie",
  cookie7Sided: "7-sided cookie",
  cookie9Sided: "9-sided cookie",
  cookie12Sided: "12-sided cookie",
  ghostish: "Ghost-ish",
  clover4Leaf: "4-leaf clover",
  clover8Leaf: "8-leaf clover",
  burst: "Burst",
  softBurst: "Soft burst",
  boom: "Boom",
  softBoom: "Soft boom",
  flower: "Flower",
  puffy: "Puffy",
  puffyDiamond: "Puffy diamond",
  pixelCircle: "Pixel circle",
  pixelTriangle: "Pixel triangle",
  bun: "Bun",
  heart: "Heart"
}
const kitName = (name: ShapeName) => kitNames[name]

const strip = [0, 0.25, 0.5, 0.75, 1] as const

export const ShapesDemo = Html.component({
  name: "ShapesDemo",
  model: Schema.Struct({ index: Schema.Finite }),
  message: ShapesDemoMessage
}).make({
  init: () => ({ index: 0 }),
  update: {
    ClickedNextShape: ($) => $.evolve({ index: (i) => (i + 1) % shapeNames.length }),
    ClickedPreviousShape: ($) => $.evolve({ index: (i) => (i + shapeNames.length - 1) % shapeNames.length })
  },
  view: (h, model) => {
    const current = shapeNames[model.index]!
    return DemoPage(h, { title: "Shapes" }).children(
      DemoSection(h, {
        title: "Shape set",
        id: "shape-set",
        children: shapeNames.map((name) =>
          h.figure
            .class("demo-shape")
            .attrs({ "data-demo": `shape-${name}` })
            .style({
              margin: "0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              width: "112px"
            })
            .children(
              Shape(h, { shape: name, size: 96, label: kitName(name) }),
              h.figcaption.class(className("labelMedium")).children(kitName(name))
            )
        )
      }),
      DemoSection(h, {
        title: "Morphing",
        id: "shape-morph",
        children: [
          MorphingShape(h, { shape: current, size: 160, label: kitName(current) }).attrs({ "data-demo": "morphing" }),
          h.div.class("demo-column").children(
            h.p.class(className("titleMedium")).attr("role", "status").children(kitName(current)),
            h.div.class("demo-row").children(
              Button(h, {
                label: "Previous",
                icon: "arrow_back",
                color: "tonal",
                onPress: ShapesDemoMessage.ClickedPreviousShape()
              }),
              Button(h, { label: "Next", icon: "arrow_forward", onPress: ShapesDemoMessage.ClickedNextShape() })
            )
          )
        ]
      }),
      DemoSection(h, {
        title: "Morph progress",
        id: "shape-morph-progress",
        children: [
          ...strip.map((progress) =>
            MorphedShape(h, { from: "circle", to: "heart", progress, size: 96 }).attrs({
              "data-demo": `circle-heart-${progress}`
            })
          ),
          ...strip.map((progress) =>
            MorphedShape(h, { from: "square", to: "cookie12Sided", progress, size: 96 }).attrs({
              "data-demo": `square-cookie-${progress}`
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Clipping",
        id: "shape-clip",
        children: (["cookie9Sided", "clover4Leaf", "arch", "pixelCircle"] as const).map((shape) =>
          h.div
            .attrs({ "data-demo": `clip-${shape}`, role: "img", "aria-label": `Avatar clipped to ${kitName(shape)}` })
            .style({
              width: "96px",
              height: "96px",
              clipPath: clipPath(shape, 96, 96),
              background: "linear-gradient(135deg, var(--md-sys-color-tertiary), var(--md-sys-color-primary-container))"
            })
        )
      })
    )
  }
})
