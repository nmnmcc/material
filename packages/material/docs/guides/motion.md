---
title: Motion
description: How components move with springs, how to choose between the expressive and standard schemes, and how reduced motion is honoured.
order: 4
---

# Motion

Material 3 Expressive describes motion as springs rather than as curves of a
fixed length. The library draws every component transition with them, and
gives you the same springs for your own.

## Springs

A spring has a stiffness and a damping ratio. Below a ratio of 1 it overshoots
its target and settles; at 1 it arrives without overshooting. Each motion
scheme defines six:

| Spring           | Use                                                          |
| ---------------- | ------------------------------------------------------------ |
| `fastSpatial`    | Small components moving or resizing: a switch handle, a menu |
| `defaultSpatial` | Larger movement: a sheet or a drawer sliding in              |
| `slowSpatial`    | Movement across the whole screen                             |
| `fastEffects`    | Small color and opacity changes: an icon filling             |
| `defaultEffects` | Larger fades, such as a scrim                                |
| `slowEffects`    | Slow fades of large areas                                    |

Spatial springs move things: position, size, corners and the width of a
stroke, such as a text field's outline thickening on focus. Effects springs
change how they look: color, opacity and elevation. Effects springs never
overshoot, since an opacity above 1 means nothing.

## Springs in CSS

Browsers have no spring timing function, so the library samples each spring
into a `linear()` easing and the time it takes to settle. Both are system
tokens, `--md-sys-motion-spring-default-spatial` and
`--md-sys-motion-spring-default-spatial-duration`, and `--md-motion-<speed>-<role>`
holds the pair, so a transition names its spring once:

```css
.drawer {
  transition:
    translate var(--md-motion-default-spatial),
    opacity var(--md-motion-default-effects);
}
```

The variables resolve to the theme's scheme, so the same rule follows
`expressive` or `standard`. Every component's stylesheet is written this way,
and a test checks that each property rides a spring of its role.

::Example{id="guides-motion/schemes"}

## Springs in TypeScript

`@nmnmcc/material/Motion` holds both schemes as data and converts any spring
to CSS, for the Web Animations API or a spring of your own:

```ts
import { expressive, standard, toCss } from "@nmnmcc/material/Motion"

const { durationMs, easing } = toCss(expressive.fastSpatial) // 361ms, linear(0, ..., 1)
element.animate({ transform: ["scale(0.8)", "scale(1)"] }, { duration: durationMs, easing })

toCss({ stiffness: 500, dampingRatio: 0.7 }) // any spring
```

`position(spring, t)` gives the spring's position at `t` seconds and
`settlingTime(spring)` its duration, for drawing frame by frame.

## Expressive and standard

`ThemeConfig.motion` picks the scheme of a subtree.

| Spring         | Expressive (stiffness, damping) | Standard  |
| -------------- | ------------------------------- | --------- |
| fastSpatial    | 800, 0.6                        | 1400, 0.9 |
| defaultSpatial | 380, 0.8                        | 700, 0.9  |
| slowSpatial    | 200, 0.8                        | 300, 0.9  |
| fastEffects    | 3800, 1                         | 3800, 1   |
| defaultEffects | 1600, 1                         | 1600, 1   |
| slowEffects    | 800, 1                          | 800, 1    |

`expressive` is the default and suits most products: movement overshoots a
little and settles, which makes interactions feel responsive. `standard` is
calmer, for utilitarian products where motion should stay out of the way. The
two schemes differ only in their spatial springs.

## Easing and duration

The earlier Material 3 easing curves and durations remain as tokens,
`--md-sys-motion-easing-emphasized` and the others, and
`--md-sys-motion-duration-short1` (50ms) to `-extra-long4` (1000ms), with the
same values in `Motion.easing` and `Motion.duration`. Use them for motion that
is not a spring, such as a looping animation or a transition with a fixed
length.

## Reduced motion

When the system asks for reduced motion (`prefers-reduced-motion: reduce`),
the spatial spring durations become `0ms`. Every component, and every rule of
yours that uses the duration tokens, then moves at once instead of travelling;
color and opacity still change through their effects springs, which carry no
movement. Some components do more:

- The focus indicator does not grow and settle.
- A morphing shape changes shape at once.
- The loading indicator holds its shape and pulses.
- A wavy progress indicator stops its wave from travelling.
- A carousel keeps every item at its large size.

When you animate from TypeScript, check the preference yourself: subscribe
with `HtmlSubscription.onMediaQuery("(prefers-reduced-motion: reduce)", ...)`
and keep the answer in your Model.

## Best practices

- Use a spatial spring for anything that moves or changes size, and an
  effects spring for color and opacity, never the other way round.
- Use `--md-motion-<speed>-<role>`, which keeps each easing with its own
  duration: the curve is sampled for that length.
- Write durations with the tokens, not in milliseconds, so reduced motion
  applies to your transitions as well.
- When an overshoot would carry something past where it must stop, such as a
  bar lifting off the edge it is docked to, keep the spring and clamp what it
  moves, as Compose does with `coerceIn`. Spring a registered number from 0
  to 1 and read it through `clamp()`:

  ```css
  @property --hidden {
    syntax: "<number>";
    inherits: false;
    initial-value: 0;
  }
  .bar {
    transform: translateY(calc(clamp(0, var(--hidden), 1) * 100%));
    transition: --hidden var(--md-motion-fast-spatial);
  }
  .bar[data-hidden] {
    --hidden: 1;
  }
  ```

  The bottom app bar, the toolbar, the search view and the text field's
  notch all move this way.

- Let one theme choose the scheme for the whole app; mixing schemes on one
  screen reads as inconsistency.
