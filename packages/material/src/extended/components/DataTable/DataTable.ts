/**
 * DataTable: sets of data across rows and columns, sortable, selectable and
 * paged, from rows in hand or loaded a page at a time by an Effect `Query`.
 *
 * @see spec/extended/data-tables/specs.md
 *
 * **Anatomy** A native `<table>` with a visually hidden caption, a header
 * row (a sort button in each sortable column), body rows with 1dp outline
 * variant dividers, an optional selection column of checkboxes, an optional
 * footer row and the pagination bar: rows per page, the range shown, and
 * first, previous, next and last buttons.
 *
 * **Behaviour** What is shown is a `DataTableRequest`: the sort, the page and
 * the page size. Given `rows`, the table owns its request, and sorts and
 * pages them itself. Given `result` (the `AsyncResult` of a query that takes
 * the request as its arguments) and `request`, the caller owns the request
 * and the table asks for each change with `onRequest`: the query loads the
 * page, its cache keeps every page and sort, and while a new one loads the
 * last one stays with a progress indicator. Sorting cycles ascending,
 * descending, none, and returns to the first page; a new page size keeps the
 * first row shown. Selection belongs to the caller: `selected` row ids and
 * `onSelect`; a press anywhere on a row toggles it.
 *
 * **Accessibility** Native table semantics, the first column as row headers,
 * `aria-sort` on the sorted column's header, checkboxes named by their row,
 * a pagination group whose range is a polite status, and `aria-busy` while a
 * page loads.
 *
 * **Deviations** Material 3 has no data tables: the spec is
 * `spec/extended/data-tables/`. Rows have state layers but no ripple, since
 * a table row can't hold one.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { DataTable } from "@nmnmcc/material/extended/DataTable"
 *
 * const desserts = [
 *   { name: "Frozen yogurt", calories: 159, fat: 6 },
 *   { name: "Ice cream sandwich", calories: 237, fat: 9 },
 *   { name: "Eclair", calories: 262, fat: 16 }
 * ]
 *
 * const Message = UiSchema.TaggedEnum({ SelectedRows: { ids: Schema.Array(Schema.String) } })
 *
 * export const Desserts = Html.component({
 *   name: "Desserts",
 *   model: Schema.Struct({ selected: Schema.Array(Schema.String) }),
 *   message: Message
 * }).make({
 *   init: () => ({ selected: [] }),
 *   update: { SelectedRows: ($, { ids }) => $.evolve({ selected: () => ids }) },
 *   view: (h, model) =>
 *     DataTable(h, {
 *       label: "Desserts",
 *       columns: [
 *         { id: "name", header: "Dessert", value: (row) => row.name, sortable: true },
 *         { id: "calories", header: "Calories", value: (row) => row.calories, numeric: true, sortable: true },
 *         { id: "fat", header: "Fat (g)", value: (row) => row.fat, numeric: true }
 *       ],
 *       rows: desserts,
 *       rowId: (row) => row.name,
 *       selected: model.selected,
 *       onSelect: (ids) => Message.SelectedRows({ ids })
 *     })
 * })
 * ```
 *
 * @since 0.3.0
 */
import { Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Icon } from "../../../Icon.ts"
import { Ripple, TouchTarget } from "../../../Ripple.ts"
import { className } from "../../../Typography.ts"
import { Checkbox } from "../../../components/Checkbox/Checkbox.ts"
import { IconButton } from "../../../components/IconButton/IconButton.ts"
import { Menu, MenuItem } from "../../../components/Menu/Menu.ts"
import { LinearProgress } from "../../../components/Progress/Progress.ts"

// ---------------------------------------------------------------------------
// Specs (md.comp.data-table)
// ---------------------------------------------------------------------------

/**
 * The numbers of `spec/extended/data-tables/specs.md`, in dp, at density 0.
 *
 * @category tokens
 * @since 0.3.0
 */
export const spec = {
  headerHeight: 56,
  rowHeight: 52,
  footerHeight: 52,
  /** What each step of density takes from every height. */
  densityStep: 4,
  cellPadding: 16,
  dividerThickness: 1,
  checkboxSize: 18,
  sortIconSize: 18,
  sortIconSpace: 4,
  paginationHeight: 56,
  paginationPadding: 8,
  pageSizeHeight: 40
} as const

/**
 * A density of the table: 0, the default, to −3, each 4dp shorter.
 *
 * @category schemas
 * @since 0.3.0
 */
export const DataTableDensity = Schema.Literals([0, -1, -2, -3])

/**
 * A density of the table.
 *
 * @category models
 * @since 0.3.0
 */
export type DataTableDensity = typeof DataTableDensity.Type

/**
 * The heights of the header, body and footer rows at a density.
 *
 * @category utils
 * @since 0.3.0
 */
export const heights = (density: DataTableDensity): { readonly header: number; readonly row: number } => ({
  header: spec.headerHeight + density * spec.densityStep,
  row: spec.rowHeight + density * spec.densityStep
})

// ---------------------------------------------------------------------------
// Requests and pages
// ---------------------------------------------------------------------------

/**
 * Which way a column sorts.
 *
 * @category schemas
 * @since 0.3.0
 */
export const SortDirection = Schema.Literals(["ascending", "descending"])

/**
 * Which way a column sorts.
 *
 * @category models
 * @since 0.3.0
 */
export type SortDirection = typeof SortDirection.Type

/**
 * The column the rows are sorted by, by its `id`, and the direction.
 *
 * @category schemas
 * @since 0.3.0
 */
export const DataTableSort = Schema.Struct({ column: Schema.String, direction: SortDirection })

/**
 * The column the rows are sorted by, and the direction.
 *
 * @category models
 * @since 0.3.0
 */
export type DataTableSort = typeof DataTableSort.Type

/**
 * What a table shows: the sort, the page (from 0) and the page size, `null`
 * for every row on one page. It is the arguments, or part of them, of a
 * query that loads a page.
 *
 * @category schemas
 * @since 0.3.0
 */
export const DataTableRequest = Schema.Struct({
  sort: Schema.NullOr(DataTableSort),
  page: Schema.Int,
  pageSize: Schema.NullOr(Schema.Int)
})

/**
 * What a table shows.
 *
 * @category models
 * @since 0.3.0
 */
export type DataTableRequest = typeof DataTableRequest.Type

/**
 * The first request of a table: unsorted, the first page.
 *
 * @category utils
 * @since 0.3.0
 */
export const initialRequest = (options: {
  readonly sort?: DataTableSort | null | undefined
  readonly pageSize?: number | null | undefined
}): DataTableRequest => ({ sort: options.sort ?? null, page: 0, pageSize: options.pageSize ?? null })

/**
 * The schema of a page a query loads: its rows and how many rows there are
 * in all.
 *
 * @category schemas
 * @since 0.3.0
 */
export const DataTablePage = <Row extends Schema.Top>(row: Row) =>
  Schema.Struct({ rows: Schema.Array(row), total: Schema.Int })

/**
 * A page of rows and how many there are in all.
 *
 * @category models
 * @since 0.3.0
 */
export interface DataTablePage<Row> {
  readonly rows: ReadonlyArray<Row>
  readonly total: number
}

/**
 * The request after a press on the header of `column`: ascending, then
 * descending, then unsorted, back on the first page.
 *
 * @category utils
 * @since 0.3.0
 */
export const nextSort = (request: DataTableRequest, column: string): DataTableRequest => {
  const sort = request.sort
  const next: DataTableSort | null =
    sort === null || sort.column !== column
      ? { column, direction: "ascending" }
      : sort.direction === "ascending"
        ? { column, direction: "descending" }
        : null
  return { ...request, sort: next, page: 0 }
}

/**
 * The request after the page size changes: the page that holds the first
 * row shown before.
 *
 * @category utils
 * @since 0.3.0
 */
export const withPageSize = (request: DataTableRequest, pageSize: number): DataTableRequest => ({
  ...request,
  page: Math.floor((request.page * (request.pageSize ?? 0)) / pageSize),
  pageSize
})

/**
 * How many pages `total` rows fill: at least one.
 *
 * @category utils
 * @since 0.3.0
 */
export const pageCount = (total: number, pageSize: number | null): number =>
  pageSize === null || pageSize <= 0 ? 1 : Math.max(1, Math.ceil(total / pageSize))

/**
 * A value a column sorts by: numbers in order, text by the locale's
 * collation with numbers in it compared as numbers, and empty values last
 * in either direction.
 *
 * @category models
 * @since 0.3.0
 */
export type CellValue = string | number | null

/**
 * The rows sorted by the column `sort` names, through its `value`. The sort
 * is stable, so rows that compare equal keep their order.
 *
 * @category utils
 * @since 0.3.0
 */
export const sortRows = <Row>(
  rows: ReadonlyArray<Row>,
  columns: ReadonlyArray<{ readonly id: string; readonly value: (row: Row) => CellValue }>,
  sort: DataTableSort | null,
  locale?: string
): ReadonlyArray<Row> => {
  if (sort === null) return rows
  const column = columns.find((candidate) => candidate.id === sort.column)
  if (column === undefined) return rows
  const collator = new Intl.Collator(locale, { numeric: true })
  const sign = sort.direction === "ascending" ? 1 : -1
  const keyed = rows.map((row) => ({ row, value: column.value(row) }))
  return keyed
    .toSorted((a, b) => {
      if (a.value === null || b.value === null) return a.value === b.value ? 0 : a.value === null ? 1 : -1
      const order =
        typeof a.value === "number" && typeof b.value === "number"
          ? a.value - b.value
          : collator.compare(String(a.value), String(b.value))
      return sign * order
    })
    .map(({ row }) => row)
}

/**
 * The page `request` asks for, from every row: sorted, then sliced. A
 * query's fetcher can serve a request with it from rows it holds.
 *
 * @category utils
 * @since 0.3.0
 */
export const pageOf = <Row>(
  rows: ReadonlyArray<Row>,
  columns: ReadonlyArray<{ readonly id: string; readonly value: (row: Row) => CellValue }>,
  request: DataTableRequest,
  locale?: string
): DataTablePage<Row> => {
  const sorted = sortRows(rows, columns, request.sort, locale)
  if (request.pageSize === null) return { rows: sorted, total: rows.length }
  const page = Math.min(request.page, pageCount(rows.length, request.pageSize) - 1)
  return {
    rows: sorted.slice(page * request.pageSize, (page + 1) * request.pageSize),
    total: rows.length
  }
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/**
 * What `DataTableState` needs: how many rows there are in all, the request
 * when the caller owns it, the first request when the table does, and the
 * page sizes to offer.
 *
 * @category schemas
 * @since 0.3.0
 */
export const DataTableStateProps = Schema.Struct({
  total: Schema.Int,
  request: Schema.NullOr(DataTableRequest),
  initialRequest: DataTableRequest,
  pageSizes: Schema.Array(Schema.Int)
})

/**
 * The props of `DataTableState`.
 *
 * @category models
 * @since 0.3.0
 */
export type DataTableStateProps = typeof DataTableStateProps.Type

/**
 * The Model of `DataTableState`: its own request, used when the caller
 * gives none, and whether the page size menu is open.
 *
 * @category schemas
 * @since 0.3.0
 */
export const DataTableStateModel = Schema.Struct({ request: DataTableRequest, menu: Schema.Boolean })

/**
 * The state `DataTableState` keeps.
 *
 * @category models
 * @since 0.3.0
 */
export type DataTableStateModel = typeof DataTableStateModel.Type

/**
 * The messages of `DataTableState`.
 *
 * @category events
 * @since 0.3.0
 */
export const DataTableStateMessage = UiSchema.TaggedEnum({
  /** The sort button of a column was pressed. */
  PressedSort: { column: Schema.String },
  /** A pagination button was pressed. */
  PressedPage: { page: Schema.Int },
  /** The page size menu asked to open or close. */
  RequestedPageSizeMenu: { open: Schema.Boolean },
  /** A page size was picked from the menu. */
  PickedPageSize: { pageSize: Schema.Int }
})

/**
 * A message `DataTableState` handles.
 *
 * @category events
 * @since 0.3.0
 */
export type DataTableStateMessage = typeof DataTableStateMessage.Type

/**
 * The events of `DataTableState`: a change of the request it doesn't own.
 *
 * @category events
 * @since 0.3.0
 */
export const DataTableStateEvents = UiSchema.TaggedEnum({
  /** Asks the caller to show `request`. */
  RequestedRows: { request: DataTableRequest }
})

/**
 * An event `DataTableState` emits.
 *
 * @category events
 * @since 0.3.0
 */
export type DataTableStateEvents = typeof DataTableStateEvents.Type

/**
 * The headless behaviour of a data table. Parts: `sort` (a column's sort
 * button, by column id), `page` (a pagination button, by page) and
 * `pageSizeMenu` (the `Menu` of page sizes); values `request` (with the page
 * kept within the rows), `pageCount` and `total`.
 *
 * @category components
 * @since 0.3.0
 */
export const DataTableState = Html.component({
  name: "DataTableState",
  props: DataTableStateProps,
  model: DataTableStateModel,
  message: DataTableStateMessage,
  events: DataTableStateEvents
}).make({
  init: ($) => ({ request: $.props.initialRequest, menu: false }),
  update: ($, message) => {
    const request = $.props.request ?? $.model.request
    // The caller's request is asked for; the table's own is set.
    const show = (next: DataTableRequest) =>
      $.props.request === null
        ? $.evolve({ request: () => next, menu: () => false })
        : $.evolve({ menu: () => false }).emit(DataTableStateEvents.RequestedRows({ request: next }))
    return DataTableStateMessage.match(message, {
      PressedSort: ({ column }) => show(nextSort(request, column)),
      PressedPage: ({ page }) => show({ ...request, page: Math.max(0, page) }),
      RequestedPageSizeMenu: ({ open }) => $.evolve({ menu: () => open }),
      PickedPageSize: ({ pageSize }) =>
        pageSize === request.pageSize ? $.evolve({ menu: () => false }) : show(withPageSize(request, pageSize))
    })
  },
  parts: (p, model) => {
    const own = p.props.request ?? model.request
    const pages = pageCount(p.props.total, own.pageSize)
    const request: DataTableRequest = { ...own, page: Math.min(Math.max(0, own.page), pages - 1) }
    return p.child(Menu, {
      props: {
        open: model.menu,
        variant: "baseline",
        items: p.props.pageSizes.map((size) => ({
          value: `${size}`,
          label: `${size}`,
          checked: size === request.pageSize
        }))
      },
      onEmit: (event) =>
        event._tag === "Picked"
          ? DataTableStateMessage.PickedPageSize({ pageSize: Number(event.value) })
          : event._tag === "RequestedOpen" || event._tag === "RequestedClose"
            ? DataTableStateMessage.RequestedPageSizeMenu({ open: event._tag === "RequestedOpen" })
            : undefined,
      parts: (menu) => ({
        request,
        pageCount: pages,
        total: p.props.total,
        pageSizeMenu: menu,
        sort: p.part("button", (b, column: string) =>
          b.attrs({ type: "button" }).on("click", DataTableStateMessage.PressedSort({ column }))
        ),
        page: p.part("button", (b, page: number) => b.on("click", DataTableStateMessage.PressedPage({ page })))
      })
    })
  }
})

// ---------------------------------------------------------------------------
// View
// ---------------------------------------------------------------------------

/**
 * A column of a data table.
 *
 * - `id`: names the column in a sort.
 * - `header`: the text of its header cell.
 * - `value`: what the column holds for a row: what it sorts by, and what the
 *   cell shows unless `cell` draws it. Numbers read in the table's locale.
 * - `cell`: draws the cell, such as a formatted price or a chip.
 * - `numeric`: aligns the column to the end, in tabular figures.
 * - `sortable`: puts a sort button in its header.
 * - `width`: a CSS width, for a column whose content would wrap badly.
 *
 * @category models
 * @since 0.3.0
 */
export interface DataTableColumn<Row, M = never> {
  readonly id: string
  readonly header: string
  readonly value: (row: Row) => CellValue
  readonly cell?: ((row: Row) => string | View.Content<M> | View.Children<M, never> | null) | undefined
  readonly numeric?: boolean | undefined
  readonly sortable?: boolean | undefined
  readonly width?: string | undefined
}

/**
 * The words a table says, for another language. Numbers follow `locale`.
 *
 * @category models
 * @since 0.3.0
 */
export interface DataTableStrings {
  readonly rowsPerPage: string
  readonly range: (first: string, last: string, total: string) => string
  readonly firstPage: string
  readonly previousPage: string
  readonly nextPage: string
  readonly lastPage: string
  readonly pagination: string
  readonly selectAll: string
  readonly selectRow: (name: string) => string
  readonly empty: string
  readonly loading: string
  readonly failed: string
}

/**
 * The words of a table in English.
 *
 * @category utils
 * @since 0.3.0
 */
export const englishStrings: DataTableStrings = {
  rowsPerPage: "Rows per page",
  range: (first, last, total) => `${first}–${last} of ${total}`,
  firstPage: "First page",
  previousPage: "Previous page",
  nextPage: "Next page",
  lastPage: "Last page",
  pagination: "Pagination",
  selectAll: "Select all rows on this page",
  selectRow: (name) => `Select ${name}`,
  empty: "No rows",
  loading: "Loading rows",
  failed: "The rows couldn't be loaded."
}

/**
 * What every data table takes.
 *
 * - `label`: the table's caption and accessible name.
 * - `columns`: in order; the first names each row.
 * - `rowId`: a row's stable id, for selection and keys.
 * - `selected`, `onSelect`: the ids of the selected rows, which the caller
 *   owns, and the message with the new list. With `onSelect`, rows show
 *   checkboxes.
 * - `pageSizes`: the sizes rows per page offers.
 * - `density`: 0 to −3, each 4dp denser, for people who opt in.
 * - `footer`: a row of text below the body, by column id, such as totals.
 * - `maxHeight`: a CSS height past which the body scrolls under the header.
 * - `strings`, `locale`: the words and the number format.
 * - `key`: tells apart two tables drawn by one component.
 *
 * @category models
 * @since 0.3.0
 */
export interface DataTableCommon<Row, M> {
  readonly key?: string | undefined
  readonly label: string
  readonly columns: ReadonlyArray<DataTableColumn<Row, M>>
  readonly rowId: (row: Row) => string
  readonly selected?: ReadonlyArray<string> | undefined
  readonly onSelect?: ((selected: ReadonlyArray<string>) => M) | undefined
  readonly pageSizes?: ReadonlyArray<number> | undefined
  readonly density?: DataTableDensity | undefined
  readonly footer?: Readonly<Record<string, string>> | undefined
  readonly maxHeight?: string | undefined
  readonly strings?: Partial<DataTableStrings> | undefined
  readonly locale?: string | undefined
}

/**
 * A table of rows in hand, which it sorts and pages itself.
 *
 * - `initialSort`, `pageSize`: the first sort, and the rows per page;
 *   without `pageSize` every row shows.
 *
 * @category models
 * @since 0.3.0
 */
export interface DataTableLocal<Row> {
  readonly rows: ReadonlyArray<Row>
  readonly initialSort?: DataTableSort | undefined
  readonly pageSize?: number | undefined
}

/**
 * A table of rows a query loads a page at a time.
 *
 * - `result`: the query's result, a page and the total.
 * - `request`: what is shown, which the caller owns and passes to the query.
 * - `onRequest`: the message with the request the user asked for.
 *
 * @category models
 * @since 0.3.0
 */
export interface DataTableRemote<Row, E, M> {
  readonly result: AsyncResult.AsyncResult<DataTablePage<Row>, E>
  readonly request: DataTableRequest
  readonly onRequest: (request: DataTableRequest) => M
}

/**
 * What a data table takes: the common options, and its rows in hand or a
 * query's result.
 *
 * @category models
 * @since 0.3.0
 */
export type DataTableOptions<Row, M, E = unknown> = DataTableCommon<Row, M> &
  (DataTableLocal<Row> | DataTableRemote<Row, E, M>)

const isRemote = <Row, M, E>(
  options: DataTableOptions<Row, M, E>
): options is DataTableCommon<Row, M> & DataTableRemote<Row, E, M> => "result" in options

type DataTableParts = Parameters<NonNullable<Parameters<typeof DataTableState>[1]["view"]>>[0]

/** What the body shows: rows, or a message across every column. */
type Body<Row> =
  | { readonly _tag: "Rows"; readonly rows: ReadonlyArray<Row> }
  | { readonly _tag: "Message"; readonly text: string; readonly alert: boolean }

const densityClass: { readonly [D in DataTableDensity]: string | false } = {
  0: false,
  [-1]: "md-data-table--density-1",
  [-2]: "md-data-table--density-2",
  [-3]: "md-data-table--density-3"
}

const text = (value: CellValue, number: Intl.NumberFormat): string =>
  value === null ? "" : typeof value === "number" ? number.format(value) : value

const draw = <Row, M, E>(
  h: Html.H<M>,
  table: DataTableParts,
  options: DataTableOptions<Row, M, E>,
  data: { readonly body: Body<Row>; readonly loading: boolean }
) => {
  const strings = { ...englishStrings, ...options.strings }
  const number = new Intl.NumberFormat(options.locale)
  const { columns } = options
  const { request } = table
  const onSelect = options.onSelect
  const selected: ReadonlySet<string> = new Set(options.selected ?? [])
  const rows = data.body._tag === "Rows" ? data.body.rows : []
  const ids = rows.map(options.rowId)
  const span = columns.length + (onSelect === undefined ? 0 : 1)

  // Selecting changes the rows on this page and keeps the rest.
  const choose = (pick: ReadonlyArray<string>, on: boolean): ReadonlyArray<string> => {
    const next = new Set(selected)
    for (const id of pick) {
      if (on) next.add(id)
      else next.delete(id)
    }
    return [...next]
  }
  const onPage = ids.filter((id) => selected.has(id)).length

  // ---------- Header ----------
  const headerCell = (column: DataTableColumn<Row, M>) => {
    const sorted = request.sort !== null && request.sort.column === column.id ? request.sort.direction : null
    const cell = h.th
      .key(column.id)
      .class("md-data-table__header-cell", column.numeric === true && "md-data-table__cell--numeric")
      .attrs({ scope: "col", "aria-sort": sorted ?? undefined })
      .style(column.width === undefined ? {} : { width: column.width })
    if (column.sortable !== true) return cell.children(column.header)
    return cell.children(
      table
        .sort(
          h.button
            .class("md-data-table__sort", "md-interactive", className("titleSmall"))
            .attr("data-sort", sorted ?? undefined),
          column.id
        )
        .children(
          Ripple(h),
          h.span.class("md-data-table__sort-label").children(column.header),
          Icon(h, "arrow_upward").class("md-data-table__sort-icon")
        )
    )
  }

  const selectCell = (key: string, checkbox: ReturnType<typeof Checkbox<M>>, header: boolean) =>
    (header ? h.th.attr("scope", "col") : h.td).key(key).class("md-data-table__select").children(checkbox)

  const head = h.thead.class("md-data-table__head").children(
    h.tr.class("md-data-table__header-row", className("titleSmall")).children(
      onSelect === undefined
        ? null
        : selectCell(
            "select",
            Checkbox(h, {
              key: "all",
              ariaLabel: strings.selectAll,
              checked: ids.length > 0 && onPage === ids.length,
              indeterminate: onPage > 0 && onPage < ids.length,
              disabled: ids.length === 0,
              onToggle: (checked) => onSelect(choose(ids, checked))
            }),
            true
          ),
      columns.map(headerCell)
    )
  )

  // ---------- Body ----------
  const bodyRows =
    data.body._tag === "Message"
      ? [
          h.tr
            .key("message")
            .class("md-data-table__row", "md-data-table__row--message")
            .children(
              h.td
                .attrs({ colspan: `${span}`, role: data.body.alert ? "alert" : undefined })
                .class("md-data-table__message")
                .children(data.body.text)
            )
        ]
      : rows.map((row, r) => {
          const id = ids[r]!
          const isSelected = selected.has(id)
          const name = text(columns[0]?.value(row) ?? null, number)
          const base = h.tr
            .key(id)
            .class("md-data-table__row", className("bodyMedium"))
            .attrs({
              "data-selectable": onSelect === undefined ? undefined : "",
              "data-selected": isSelected ? "" : undefined
            })
          const tr = onSelect === undefined ? base : base.on("click", onSelect(choose([id], !isSelected)))
          return tr.children(
            onSelect === undefined
              ? null
              : selectCell(
                  "select",
                  Checkbox(h, {
                    // Apart from the header's "all", whatever the row ids are.
                    key: `row:${id}`,
                    ariaLabel: strings.selectRow(name),
                    checked: isSelected,
                    onToggle: (checked) => onSelect(choose([id], checked))
                  }),
                  false
                ),
            columns.map((column, c) =>
              (c === 0 ? h.th.attr("scope", "row") : h.td)
                .key(column.id)
                .class("md-data-table__cell", column.numeric === true && "md-data-table__cell--numeric")
                .children(column.cell === undefined ? text(column.value(row), number) : column.cell(row))
            )
          )
        })

  const footer =
    options.footer === undefined
      ? null
      : h.tfoot.children(
          h.tr.class("md-data-table__footer-row", className("titleSmall")).children(
            onSelect === undefined ? null : h.td.key("select").class("md-data-table__select"),
            columns.map((column) =>
              h.td
                .key(column.id)
                .class("md-data-table__cell", column.numeric === true && "md-data-table__cell--numeric")
                .children(options.footer?.[column.id] ?? "")
            )
          )
        )

  // ---------- Pagination ----------
  const { pageCount: pages, total } = table
  const pageSizes = options.pageSizes ?? []
  const pagination =
    request.pageSize === null
      ? null
      : (() => {
          const size = request.pageSize
          const first = total === 0 ? 0 : request.page * size + 1
          const last = Math.min(total, (request.page + 1) * size)
          const menu = table.pageSizeMenu
          const button = (icon: string, label: string, page: number, disabled: boolean) =>
            table.page(IconButton(h, { icon, ariaLabel: label, disabled }), page).class("md-data-table__page-button")
          return h.div
            .class("md-data-table__pagination", className("bodySmall"))
            .attrs({ role: "group", "aria-label": strings.pagination })
            .children(
              pageSizes.length === 0
                ? null
                : h.div.class("md-data-table__page-size-field").children(
                    h.span
                      .class("md-data-table__rows-per-page")
                      .attr("aria-hidden", "true")
                      .children(strings.rowsPerPage),
                    menu
                      .trigger({
                        element: h.button
                          .class("md-data-table__page-size", "md-interactive", className("labelLarge"))
                          .attr("aria-label", `${strings.rowsPerPage}: ${size}`)
                      })
                      .children(
                        Ripple(h),
                        TouchTarget(h),
                        h.span.children(`${size}`),
                        Icon(h, "arrow_drop_down").class("md-data-table__page-size-icon")
                      ),
                    menu.positioner(h.div).children(
                      menu.popup(h.div.attr("aria-label", strings.rowsPerPage)).children(
                        menu.radioGroup(h.div).children(
                          pageSizes.map((option) =>
                            menu.radioItem({
                              element: MenuItem(h, {
                                label: `${option}`,
                                leadingIcon: option === size ? "check" : undefined,
                                indent: option !== size
                              }),
                              value: `${option}`,
                              closeOnClick: true
                            })
                          )
                        )
                      )
                    )
                  ),
              h.span
                .class("md-data-table__range")
                .attrs({ role: "status" })
                .children(strings.range(number.format(first), number.format(last), number.format(total))),
              h.div
                .class("md-data-table__page-buttons")
                .children(
                  button("first_page", strings.firstPage, 0, request.page === 0),
                  button("chevron_left", strings.previousPage, request.page - 1, request.page === 0),
                  button("chevron_right", strings.nextPage, request.page + 1, request.page >= pages - 1),
                  button("last_page", strings.lastPage, pages - 1, request.page >= pages - 1)
                )
            )
        })()

  return h.div
    .class("md-data-table", densityClass[options.density ?? 0])
    .attr("data-loading", data.loading ? "" : undefined)
    .children(
      h.div
        .class("md-data-table__scroll")
        .style(options.maxHeight === undefined ? {} : { maxHeight: options.maxHeight })
        .children(
          h.table
            .class("md-data-table__table")
            .attr("aria-busy", data.loading ? "true" : undefined)
            .children(
              h.caption.class("md-visually-hidden").children(options.label),
              head,
              h.tbody.class("md-data-table__body").children(bodyRows),
              footer
            ),
          data.loading
            ? h.div
                .key("loading")
                .class("md-data-table__progress")
                .children(LinearProgress(h, { value: null, label: strings.loading }))
            : null
        ),
      pagination
    )
}

/**
 * A data table: of `rows` in hand, which it sorts and pages, or of a
 * query's `result` for the caller's `request`.
 *
 * @category components
 * @since 0.3.0
 */
export const DataTable = <Row, M, E = unknown>(h: Html.H<M>, options: DataTableOptions<Row, M, E>) => {
  const pageSizes = options.pageSizes ?? []
  if (isRemote(options)) {
    const { onRequest, request, result } = options
    const page = AsyncResult.value(result)
    const strings = { ...englishStrings, ...options.strings }
    // The last page loaded stays while the next one loads; a page that
    // fails is announced in its place (spec/extended/data-tables/accessibility.md).
    const body: Body<Row> =
      AsyncResult.isFailure(result) && !result.waiting
        ? { _tag: "Message", text: strings.failed, alert: true }
        : Option.isSome(page)
          ? page.value.rows.length === 0
            ? { _tag: "Message", text: strings.empty, alert: false }
            : { _tag: "Rows", rows: page.value.rows }
          : { _tag: "Message", text: strings.loading, alert: false }
    return DataTableState(h, {
      key: options.key,
      props: {
        total: Option.match(page, { onNone: () => 0, onSome: (value) => value.total }),
        request,
        initialRequest: request,
        pageSizes
      },
      onEmit: { RequestedRows: ({ request: next }) => onRequest(next) },
      view: (table) => draw(h, table, options, { body, loading: AsyncResult.isInitial(result) || result.waiting })
    })
  }
  const { rows } = options
  return DataTableState(h, {
    key: options.key,
    props: {
      total: rows.length,
      request: null,
      initialRequest: initialRequest({ sort: options.initialSort, pageSize: options.pageSize }),
      pageSizes
    },
    view: (table) => {
      const page = pageOf(rows, options.columns, table.request, options.locale)
      const strings = { ...englishStrings, ...options.strings }
      return draw(h, table, options, {
        body:
          page.rows.length === 0
            ? { _tag: "Message", text: strings.empty, alert: false }
            : { _tag: "Rows", rows: page.rows },
        loading: false
      })
    }
  })
}
