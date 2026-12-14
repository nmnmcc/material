---
title: Radar chart
description: Several measures on axes around a circle, for comparing profiles.
category: Charts
module: RadarChart
demo: charts
order: 8
---

# Radar chart

`RadarChart` spreads `labels` around a circle as axes and draws each series
as a polygon: a 2dp outline over a 12% wash, with 8dp points. The scale
starts at zero; `max` fixes the value at the edge.

::Example{id="radar-chart/basic"}

## Behaviour

- Each axis owns the wedge around it. The active axis darkens its spoke,
  grows its points and lists every shown series in the tooltip.
- Hover, touch or the arrow keys pick the active datum; Escape clears it.
- Legend items hide and show series; one always stays shown, and the chart
  rescales on a spatial spring.
- Polygons and points grow from the center and move to new data on the
  default spatial spring of the theme. With reduced motion they take their
  place at once and fade in.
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

- Three to eight axes on one scale; two or three series at most.
