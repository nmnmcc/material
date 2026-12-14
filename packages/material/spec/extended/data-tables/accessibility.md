# Data tables: Accessibility

## Use cases

People should be able to do the following using assistive technology:

- Learn what the table holds from its name
- Move by row and column and hear each cell with its headers
- Hear how a column is sorted, and sort it
- Select rows and hear how many are selected
- Move between pages and hear which rows are shown

## Interaction & style

The table is a native `<table>`: assistive technology's table commands move through it, and the first column's cells are row headers. A visually hidden caption names it.

A sortable column's header holds a button named by the header. The header cell carries `aria-sort` (`ascending` or `descending`) while that column sorts, and none otherwise.

| Keys         | Action                                              |
| ------------ | --------------------------------------------------- |
| Tab          | Next sort button, checkbox or pagination control    |
| Space, Enter | Sort by the focused column, or press the focused button |
| Space        | Toggle the focused checkbox                         |

Each row's checkbox is named by the row's header cell (Select Frozen yogurt). The header checkbox is named "Select all rows on this page".

The pagination is a group named "Pagination". Its buttons are named First page, Previous page, Next page and Last page, and are disabled at the ends. The range label is a polite status, read when the page or the sort changes.

While a page loads, the table is `aria-busy` and a progress indicator is named "Loading rows"; a page that fails to load is announced as an alert in the body.

Selection never rests on color alone: the checkbox shows it.

In forced colors, dividers take system colors and the selected row is marked by `Highlight`.
