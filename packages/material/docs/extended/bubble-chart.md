---
title: Bubble chart
description: Bubbles on two value axes whose area shows a third measure.
category: Charts
module: BubbleChart
demo: charts
order: 5
---

# Bubble chart

`BubbleChart` is a scatter chart whose points carry a `size`. A bubble's
area, not its radius, is in proportion to its size: the largest has a 24dp
radius and none is smaller than 4dp, so no bubble overstates its value.

::Example{id="bubble-chart/basic"}

## Behaviour

- Bubbles are ringed 2dp in the surface color so they stay apart where they
  overlap; the active bubble's ring thickens to 3dp.
- The tooltip names the three measures by `xLabel`, `yLabel` and
  `sizeLabel`.
- Hover, touch or the arrow keys pick the active datum; Escape clears it.
- Legend items hide and show series; one always stays shown, and the chart
  rescales on a spatial spring.
- Bubbles grow from radius 0 and move to new data on the default spatial
  spring of the theme. With reduced motion they take their place at once and
  fade in.
- The plot measures its width, so marks are laid out in pixels at any size.
  Give each chart in one view its own `key`.

## Accessibility

- The plot is one tab stop, a group named by `label` with the role
  description "chart". The picture is hidden from assistive technology; a
  table of every value, captioned by `label`, is read in its place.
- While the keyboard moves the active datum, a status region reads it.
- Legend items are toggle buttons; pressed means shown.
- Series take the chart palette, which keeps 3:1 contrast and stays apart
  under color blindness; the legend and tooltip name every series.

## Best practices

- Keep to a few dozen bubbles: overlap hides the rest.
