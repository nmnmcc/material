---
title: Shapes
description: Round corners with the corner scale, draw the 35 shapes of the Material shape library, and morph between them.
order: 5
---

# Shapes

Shape in Material 3 Expressive comes in two parts. The **corner scale**
rounds the corners of every container, from 4px on a small chip to a full pill.
The **shape library** is a set of 35 abstract shapes (cookies, clovers,
bursts, a heart) for avatars, decoration and emphasis, which can morph into
each other. The library has one module for each.

## The corner scale

`@nmnmcc/material/Shape` holds the corner tokens; the stylesheet defines each
as `--md-sys-shape-corner-<token>`.

| Token                 | Radius | Custom property                               |
| --------------------- | ------ | --------------------------------------------- |
| `none`                | 0      | `--md-sys-shape-corner-none`                  |
| `extraSmall`          | 4px    | `--md-sys-shape-corner-extra-small`           |
| `small`               | 8px    | `--md-sys-shape-corner-small`                 |
| `medium`              | 12px   | `--md-sys-shape-corner-medium`                |
| `large`               | 16px   | `--md-sys-shape-corner-large`                 |
| `largeIncreased`      | 20px   | `--md-sys-shape-corner-large-increased`       |
| `extraLarge`          | 28px   | `--md-sys-shape-corner-extra-large`           |
| `extraLargeIncreased` | 32px   | `--md-sys-shape-corner-extra-large-increased` |
| `extraExtraLarge`     | 48px   | `--md-sys-shape-corner-extra-extra-large`     |
| `full`                | pill   | `--md-sys-shape-corner-full`                  |

```ts
import { corner, cssVariable } from "@nmnmcc/material/Shape"

corner.medium // 12
cssVariable("extraLarge") // "--md-sys-shape-corner-extra-large"
```

Components morph their own corners where the spec asks for it, such as a
button squaring its corners while pressed, with the spatial springs: you do
not need to animate them yourself.

## The shape library

`@nmnmcc/material/Shapes` draws each shape as an `<svg>` filled with the
current color, primary by default. `Shape` takes the name and a size in
pixels (48 by default); the shape fills that square.

::Example{id="guides-shapes/library"}

A shape is decorative and hidden from assistive technology unless you give it
a `label`, which makes it an image with that name. The example labels each
one so you can tell them apart; most uses need no label. The shape sets
`color` to primary on its own element, so recolor it there:
`Shape(h, { shape: "sunny" }).style({ color: "var(--md-sys-color-tertiary)" })`.

## Morphing

`MorphingShape` draws a shape and, when the `shape` you pass changes, morphs
the outline into the new one with a spring: the expressive default spatial
spring unless you pass another as `spring`.

::Example{id="guides-shapes/morph"}

The morph is a visual effect, not state: your Model holds only the name of the
shape to show, and the view always draws that shape. A mount animates the
outline in between on animation frames.

- A change back to the shape being left turns the spring round, keeping its
  velocity, so a quick double toggle never jumps.
- A change to a third shape mid-morph starts from the outline on screen.
- With reduced motion, the shape changes at once.

The spring does not read the theme's motion scheme. Under a `standard` theme,
pass `spring: Motion.standard.defaultSpatial` to match.

## Morphs you drive

`MorphedShape` freezes the morph between `from` and `to` at a `progress` you
give, from 0 to 1, for a morph tied to a gesture, a scroll position or a
slider. Values just outside 0 and 1 exaggerate the change, as a spring's
overshoot does.

::Example{id="guides-shapes/scrub"}

## Clipping content to a shape

`clipPath(name, width, height)` returns a CSS `clip-path` value that clips an
element of that size in pixels, for photos and avatars:

::Example{id="guides-shapes/clip"}

The path is in pixels, so compute it for the size the element is drawn at.

## Path data

For drawing elsewhere, such as a canvas or your own SVG, the module returns
SVG path data. Outlines live in the unit square, and `box` scales them:

```ts
import { morphPath, path } from "@nmnmcc/material/Shapes"

path("heart", { width: 48, height: 48 }) // "M24 ... Z"
morphPath("circle", "heart", 0.5, { width: 48, height: 48 }) // halfway
```

Geometry is pure and cached: computing the same shape or morph again is free.
Below the named shapes are the building blocks they are made of
(`roundedPolygon`, `regularPolygon`, `star`, `circle`, `rectangle`, `pill`,
`morph`, `morphCubics`, `toSvgPath`), for shapes of your own:

```ts
import { circle, morph, morphCubics, normalize, star, toSvgPath } from "@nmnmcc/material/Shapes"

const badge = normalize(star(8, { innerRadius: 0.7, rounding: { radius: 0.15, smoothing: 0 } }))
const toCircle = morph(badge, normalize(circle()))

toSvgPath(morphCubics(toCircle, 0.25), { width: 64, height: 64 })
```

## Best practices

- Use the corner tokens for containers, never a radius of your own: the
  scale keeps related surfaces consistent.
- Keep library shapes for emphasis and decoration (an avatar, an empty state,
  a loading moment), not for controls whose shape carries meaning.
- Morph when something changes, such as a circle becoming a heart when an
  item is liked, rather than as idle decoration.
- Label a shape only when it conveys information; otherwise leave it hidden.
