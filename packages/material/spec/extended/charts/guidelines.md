# Charts: Guidelines

## Usage

Use a chart when the shape of the data matters more than its exact values. For one number, show the number; for exact values, use a table.

| Purpose                               | Type                  |
| ------------------------------------- | --------------------- |
| Change over time                      | Line, area            |
| Comparison of categories              | Bar                   |
| Parts of a whole                      | Pie, doughnut, stacked bar |
| Relation between measures             | Scatter, bubble       |
| Profile across several measures       | Radar                 |
| Magnitude by category, cyclic order   | Polar area            |

## Series and color

- Up to 8 series. Fold the rest into "Other" or split into several charts
- A single-series chart wears `primary` so it matches the theme; multi-series and slice charts take the chart palette in order
- A series keeps its color when others are hidden or reordered
- One value axis per chart: two measures of different scale make two charts
- Bars start at zero; a line may zoom to its data

## Legend

- Show a legend for two or more series; one series is named by the title
- Legend items toggle their series; at least one stays shown, and the last shown item is marked `aria-disabled="true"`

## Labels

- Value axis: 3 to 6 rounded ticks, grouped digits (1,000), compact past 10,000 (10K), or formatted by `format` / `formatX` when given
- Category axis and scatter x-axis: labels skip evenly when they would collide
- Don't print a value on every mark: the tooltip and the table carry them

## Tooltip

- One tooltip lists every shown series at the active position, with the series key and label beside the right-aligned value in `on-surface`
- On scatter and bubble charts, the series color key sits beside the series subhead
- It stays inside the plot, flips to the other side of the datum when needed, and clears the doughnut center on wide plots
