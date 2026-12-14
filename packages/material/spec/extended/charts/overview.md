# Charts: Overview

- Eight types: line, area, bar, scatter, bubble, pie and doughnut, polar area, radar
- Drawn in SVG from Material color roles, type scale, shape and motion springs
- A chart is interactive by default: the active datum shows a tooltip on hover, touch and keyboard
- The legend toggles series; the chart rescales on a spatial spring
- Every value is also in a data table that assistive technology reads

## Types

| Type        | Shows                                          | Data                        |
| ----------- | ---------------------------------------------- | --------------------------- |
| Line        | Change over an ordered category, such as time  | Series of values            |
| Area        | Change and its volume, stacked or overlapping  | Series of values            |
| Bar         | Comparison across categories, grouped or stacked | Series of values          |
| Scatter     | Relation between two measures                  | Series of x, y points       |
| Bubble      | Relation between two measures and a third size | Series of x, y, size points |
| Pie         | Parts of one whole, up to 6 parts              | Slices                      |
| Doughnut    | A pie with room for a total in its center      | Slices                      |
| Polar area  | Magnitudes of categories on equal angles       | Slices                      |
| Radar       | Several measures of one or more subjects       | Series of values            |

The types and their data follow [Chart.js](https://www.chartjs.org/docs/latest/charts/), the most used web charting library, so people moving from it find the same names and options.
