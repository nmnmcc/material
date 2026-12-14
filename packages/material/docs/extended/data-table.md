---
title: Data table
description: Sets of data across rows and columns, sortable, selectable and paged, from rows in hand or a query.
category: Tables
module: DataTable
demo: data-tables
order: 1
---

# Data table

`DataTable` shows records across rows and columns: a header row of title
small text, body rows of body medium 52dp tall with 1dp outline variant
dividers, and numbers aligned to the end in tabular figures.

::Example{id="data-table/basic"}

## Columns

Each column has an `id`, a `header` and a `value`: what it holds for a row,
what it sorts by, and what the cell shows unless `cell` draws it. `numeric`
aligns it to the end; `sortable` puts a sort button in its header. The first
column names each row: it is the row header, and its text names the row's
checkbox.

## Sorting, pages and density

A press on a sortable header sorts ascending, then descending, then not at
all, and goes back to the first page. `pageSize` pages the rows and
`pageSizes` lets people pick another; a new size keeps the first row shown.
`footer` adds a row of totals. `density` from `0` to `-3` takes 4dp from
every row per step, for people who opt in to denser tables.

::Example{id="data-table/pagination"}

## Selection

With `onSelect`, every row has a checkbox and a press anywhere on a row
toggles it. The caller owns `selected`, the ids `rowId` gives. The header
checkbox selects or clears the page, and shows mixed while some are selected.

## Loading a page at a time

For rows on a server, the caller owns a `DataTableRequest` (the sort, the
page and its size) and makes it the arguments of a `Query.Service` whose
`success` is `DataTablePage(Row)`: a page of rows and the total. The table
takes the query's `result` with the `request`, and asks for each change with
`onRequest`.

The query does the rest. Each request is its own cache entry, so a page seen
before shows at once; while the next one loads, the last page stays and a
progress indicator runs under the header, with `aria-busy` on the table; a
failure is announced in the table. `pageOf` sorts and slices rows by a
request, for a fetcher that holds them.

::Example{id="data-table/query"}

## Behaviour

- Rows don't move when they sort or page: the new order appears at once.
- The sort indicator turns between ascending and descending on the fast
  spatial spring; state layers and the selected color change on fast
  effects.
- With `maxHeight`, the body scrolls under the header, which keeps the
  surface it is on (`--md-data-table-surface`).

## Accessibility

- A native `<table>`, named by its caption, `label`. The first column's
  cells are row headers.
- A sortable column's header holds a button; the header carries `aria-sort`
  while it sorts.
- Each checkbox is named by its row ("Select Eclair"); the header checkbox is
  "Select all rows on this page".
- The pagination is a group; its range is a polite status, and its buttons
  are disabled at the ends.
- `strings` and `locale` change the words and the number format.

## Best practices

- Put the column that names a row first.
- Keep units in the header, not in every cell.
- Paginate when rows don't fit the view, with two to four page sizes.
