# Data tables: Overview

- A data table displays sets of data across rows and columns ([glossary](https://m3.material.io/foundations/glossary))
- Drawn as an HTML table from Material color roles, type scale, dividers, state layers and the checkbox
- Columns can sort; rows can be selected, a page at a time
- Rows come in hand, or a page at a time from the server: the sort and page are the arguments of a query, and the last page stays while the next loads
- Density can be raised by people who opt in, in 4dp steps ([component scaling](https://m3.material.io/foundations/layout/grids-spacing))

## Elements

| Element    | Shows                                                        |
| ---------- | ------------------------------------------------------------ |
| Header row | The name of each column; a sortable column's sort indicator  |
| Rows       | One record each, a value per column                          |
| Checkboxes | Which rows are selected, when selection is a primary activity |
| Footer row | Totals or other summaries of the columns (optional)          |
| Pagination | The range of rows shown, rows per page, previous and next    |

## Sources

Material 3 names data tables among the components that inherit selection ([selection](https://m3.material.io/foundations/interaction/selection)) and uses them as its example of high information density ([grids & spacing](https://m3.material.io/foundations/layout/grids-spacing)), but has no page for them. These pages define one on its foundations:

- Rows, dividers, selected colors and state layers follow lists, dividers and states
- Behaviour follows the WAI-ARIA Authoring Practices [sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)
- Option names follow [TanStack Table](https://tanstack.com/table) where they fit (`id`, `header`, `cell`, `getRowId` as `rowId`)

Angular Material's M3 table, sort header and paginator were read as a cross-check only; where they differ from the foundations above, the foundations win (for example, row dividers are outline variant, as `md.comp.divider.color`, not outline).
