---
title: Scatter chart
description: Points on two value axes, for the relation between two measures.
category: Charts
module: ScatterChart
demo: charts
order: 4
---

# Scatter chart

`ScatterChart` places each point at its `x` and `y`. Both axes fit the
data; `xMin`, `xMax`, `yMin` and `yMax` fix their ends.

::Example{id="scatter-chart/basic"}

## Behaviour

- Every point has a 24dp target, though it is drawn at 8dp. The active point
  grows to 12dp, and the tooltip shows its series and both values, named by
  `xLabel` and `yLabel`.
- The keyboard steps through the points series by series.
- Hover, touch or the arrow keys pick the active datum; Escape clears it.
- Legend items hide and show series; one always stays shown, and the chart
  rescales on a spatial spring.
- Marks enter from the baseline and move to new data on the default spatial
  spring of the theme. With reduced motion they take their place at once.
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

- Name both measures with `xLabel` and `yLabel`, units included.
- For thousands of points, aggregate first.
