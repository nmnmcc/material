---
title: Pie and doughnut charts
description: The parts of one whole, as a pie or a doughnut with a total in its center.
category: Charts
module: PieChart
demo: charts
order: 6
---

# Pie and doughnut charts

`PieChart` and `DoughnutChart` draw slices from 12 o'clock clockwise, 2dp
apart (with no seam when one slice fills the circle). A doughnut's hole is
half its radius (`hole`), and can hold a value over a label (`center`), or a
function of the visible total so it updates when slices are hidden.

::Example{id="pie-chart/doughnut"}

## Behaviour

- The active slice moves 8dp outward and the tooltip shows its value and
  its share of the shown slices.
- The legend lists the slices; a hidden slice closes and the rest share the
  circle.
- Slices sweep out from 12 o'clock on the default spatial spring.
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

- Six slices at most; fold the rest into "Other".
- To compare parts across several wholes, use a stacked bar chart.
