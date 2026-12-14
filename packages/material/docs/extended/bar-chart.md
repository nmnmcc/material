---
title: Bar chart
description: Bars comparing values across categories, grouped or stacked, vertical or horizontal.
category: Charts
module: BarChart
demo: charts
order: 3
---

# Bar chart

`BarChart` draws a group of bars per category: 64% of the category at most,
no bar thicker than 24dp, 2dp apart, rounded 4dp at the data end and square
at the baseline.

::Example{id="bar-chart/basic"}

## Stacked and horizontal

`stacked: true` piles the series into one bar, 2dp between segments.
`horizontal: true` runs bars across, with the categories down the side,
for long labels or many categories.

::Example{id="bar-chart/stacked"}

## Behaviour

- An 8% state layer marks the active category; the tooltip lists every
  shown series there.
- Bars always start at zero, and negative values hang below it.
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

- Sort categories by value unless they have an order of their own.
- Use a horizontal chart when labels are long.
