---
title: Area chart
description: Lines with the area beneath them washed in color, overlapping or stacked.
category: Charts
module: AreaChart
demo: charts
order: 2
---

# Area chart

`AreaChart` is a line chart whose areas are filled: a 12% wash where they
overlap, 38% when `stacked` piles them into bands that add up to a total.

::Example{id="area-chart/stacked"}

## Data

As a line chart: `labels` and one value per label for each series. The value
axis starts at zero. Points are left out; `points: true` draws them.

## Behaviour

- Stacked, each series sits on the shown series before it; hiding one closes
  its band.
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

- Stack areas when the total matters; overlap them to compare two or three.
- Put the steadiest series at the bottom of a stack.
