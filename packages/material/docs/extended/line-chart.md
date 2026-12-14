---
title: Line chart
description: Series of values joined by lines over ordered categories, such as months.
category: Charts
module: LineChart
demo: charts
order: 1
---

# Line chart

`LineChart` draws one line per series over category labels. It owns only
what a chart truly owns (the active datum, the hidden series and its width),
so you pass the data and nothing else.

::Example{id="line-chart/basic"}

## Data

`labels` are the categories in order; each series has one value per label.
`null` leaves a gap in the line. The value axis fits the data; `zero: true`
starts it at zero, and `min` and `max` fix its ends.

## Curves and points

`smooth: true` draws a monotone curve, which never overshoots a value.
`points: false` leaves out the 8dp points.

::Example{id="line-chart/smooth"}

## Formats

`format` reads values in axis ticks, the tooltip and the table. Without it,
axis ticks group digits and turn compact past 10,000. `locale` sets the locale
of the defaults.

```ts
LineChart(h, { label: "Revenue", labels, series, format: (value) => `$${value}K` })
```

## Behaviour

- The crosshair marks the active category, its points grow to 12dp and the
  tooltip lists every shown series there.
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

- Up to eight series; fold the rest into "Other".
- One value axis: two measures of different scale make two charts.
- For a single number, show the number, not a chart.
