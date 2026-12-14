# Data tables: Guidelines

## Usage

Use a data table when people need to scan, compare or act on exact values across many records. For the shape of the data, use a chart; for a few items with one or two values, use a list.

## Columns

- Put the column that names a row first
- Align numbers to the end, in tabular figures, and text to the start; align a header like its column
- Keep units in the header (Price (USD)), not in every cell
- Give a column a width only when its content would wrap badly

## Sorting

- Make a column sortable when its order means something
- A first press sorts ascending, a second descending, a third clears the sort
- Sorting goes back to the first page

## Selection

- Show checkboxes when selection is a primary activity ([selection](https://m3.material.io/foundations/interaction/selection))
- The header checkbox selects or clears every row on the page; it shows mixed while some are selected
- A press anywhere on a selectable row toggles it; the checkbox stays the control for keyboard and assistive technology
- Act on a selection from a toolbar or app bar above the table

## Pagination

- Paginate when rows don't fit the view; offer 2 to 4 page sizes
- The range reads first to last of total (1–10 of 42)
- Changing the page size keeps the first row shown on the new page

## Data on a server

- When rows don't all reach the browser, let the server sort and page them: the table's request (sort, page, page size) is the query's arguments
- Keep the last page while the next one loads, under a progress indicator, rather than an empty table
- Cache pages, so going back shows a page at once

## Density

- Start at density 0. Offer denser rows as a setting people opt in to, and don't change it with the window size ([grids & spacing](https://m3.material.io/foundations/layout/grids-spacing))
- At −2 and −3, rows are shorter than a checkbox's 48dp target; use them for read-only tables
