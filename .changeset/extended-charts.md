---
"@nmnmcc/material": minor
---

Add `@nmnmcc/material/extended`: components Material 3 has no page for, built on its color, type, shape and motion to specs of their own in `spec/extended/`. The first are eight SVG charts: `LineChart`, `AreaChart`, `BarChart`, `ScatterChart`, `BubbleChart`, `PieChart` (with `DoughnutChart`), `PolarAreaChart` and `RadarChart`, on a shared `Chart` foundation with an eight-role palette, crosshair tooltips, legend toggles, keyboard navigation and a data table for assistive technology. Import their styles from `@nmnmcc/material/extended/styles.css`. Alongside them, `DataTable` (spec in `spec/extended/data-tables/`): sortable columns, row selection, pagination with a page size menu, a footer row and four densities, from rows in hand or a page at a time from an Effect `Query` whose arguments are the table's `DataTableRequest`.
