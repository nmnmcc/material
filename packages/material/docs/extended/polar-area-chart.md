---
title: Polar area chart
description: Categories on equal angles whose radius shows their value.
category: Charts
module: PolarAreaChart
demo: charts
order: 7
---

# Polar area chart

`PolarAreaChart` gives every slice the same angle and its value as its
radius, on a scale from zero drawn as rings with their values up the 12
o'clock spoke. It suits categories with a cyclic order, such as directions
or hours.

::Example{id="polar-area-chart/basic"}

## Behaviour

- The active slice moves 8dp outward and the tooltip shows its value.
- Hiding a slice gives its angle to the rest.
- Slices grow from the center on the default spatial spring.
- Give each chart in one view its own `key`.

## Accessibility

- The plot is one tab stop, a group named by `label` with the role
  description "chart". The picture is hidden from assistive technology; a
  table of every value, captioned by `label`, is read in its place.
- While the keyboard moves the active datum, a status region reads it.
- Legend items are toggle buttons; pressed means shown.
- Series take the chart palette, which keeps 3:1 contrast and stays apart
  under color blindness; the legend and tooltip name every series.

## Best practices

- Radius exaggerates large values; for exact comparison, use a bar chart.
