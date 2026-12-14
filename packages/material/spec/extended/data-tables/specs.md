# Data tables: Specs

## Anatomy

1. Container
2. Header row
3. Header cell, with a sort button in a sortable column
4. Sort indicator
5. Row
6. Cell
7. Row divider
8. Checkbox, in the selection column
9. Footer row (optional)
10. Pagination: rows per page, page size button, range label, first, previous, next and last buttons

## Tokens & specs

[tokens: md.comp.data-table]

## Color

| Element                         | Role                                                     |
| ------------------------------- | -------------------------------------------------------- |
| Container                       | Surface (the surface the table is on)                    |
| Header text                     | On surface                                               |
| Cell and footer text            | On surface                                               |
| Row divider                     | Outline variant (`md.comp.divider.color`)                |
| Sort indicator, sorted          | On surface                                               |
| Sort indicator, unsorted hover  | On surface variant                                       |
| Selected row container          | Secondary container (`md.comp.list.list-item.selected.container.color`) |
| Selected row text               | On secondary container (`md.comp.list.list-item.selected.label-text.color`) |
| State layer                     | On surface                                               |
| Pagination text                 | On surface variant                                       |
| Pagination icons                | On surface variant; disabled on surface at 38%           |

The header stays on the container color while the body scrolls under it.

## Measurements

| Element                         | Density 0 | −1   | −2   | −3   |
| ------------------------------- | --------- | ---- | ---- | ---- |
| Header row height               | 56dp      | 52dp | 48dp | 44dp |
| Row height                      | 52dp      | 48dp | 44dp | 40dp |
| Footer row height               | 52dp      | 48dp | 44dp | 40dp |

Each density step takes 4dp from the height, as Material's [component scaling](https://m3.material.io/foundations/layout/grids-spacing) applies it; text keeps its size. The header row is as tall as a one-line list item (`md.comp.list.list-item.one-line.container.height`). A row holds body medium's 20dp line between 16dp spaces (`md.sys.measurement.space200`), and its checkbox's 48dp target inside it at density 0.

| Element                          | Value                                                     |
| -------------------------------- | --------------------------------------------------------- |
| Cell padding                     | 16dp start and end (`md.sys.measurement.space200`, the list item's leading and trailing space) |
| Row divider                      | 1dp, below every header and body row                      |
| Selection column                 | Checkbox box 18dp, 16dp from the start; its 40dp state layer reaches past it, as a list's leading checkbox |
| Sort indicator                   | 18dp `arrow_upward`, 4dp from the header text; on the start side in a numeric column |
| Sort button                      | The whole header cell; state layer fills it               |
| Pagination container height      | 56dp                                                      |
| Pagination padding               | 8dp start and end                                         |
| Rows per page to page size button | 8dp                                                      |
| Page size button                 | 40dp high, padding 12dp start and 8dp end, corner full, 18dp `arrow_drop_down` 4dp after the value |
| Range label                      | 24dp after the page size button, 16dp before the buttons |
| Pagination buttons               | Standard small icon buttons, 40dp, 48dp targets           |

## Typography

| Element                 | Type role    |
| ----------------------- | ------------ |
| Header text             | Title small  |
| Cell text               | Body medium  |
| Footer text             | Title small  |
| Pagination text         | Body small   |
| Page size value         | Label large  |

Numeric columns align to the end and use tabular figures ([typography](https://m3.material.io/styles/typography)). Text columns align to the start. A cell's text is never truncated by default; a column with a width wraps it.

## States

| State    | Element                                                                 |
| -------- | ----------------------------------------------------------------------- |
| Hover    | Sortable header cell: 8% state layer and the indicator shows in on surface variant. Selectable row: 8% state layer |
| Focus    | Sort button: 10% state layer and the focus ring, 3dp secondary, inside the cell |
| Pressed  | Sort button: ripple. Selectable row: 10% state layer                   |
| Sorted   | Indicator in on surface; ascending points up, descending down          |
| Selected | Row in secondary container, its text in on secondary container         |
| Disabled | Pagination button at the first or last page: icon on surface at 38%    |
| Loading  | The last page stays; a 4dp indeterminate linear progress indicator runs along the header's divider. With no page yet, the body reads "Loading rows" |
| Failed   | With no page to keep, the body reads that the rows couldn't be loaded  |

## Motion

| Change                                          | Spring        |
| ----------------------------------------------- | ------------- |
| Sort indicator turns between ascending and descending | Fast spatial |
| Sort indicator shows and hides                  | Fast effects  |
| Row selected, state layers                      | Fast effects  |

Rows don't move when they sort or page: the new order appears at once, so the eye can read it.
