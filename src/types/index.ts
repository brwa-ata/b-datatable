import type { BDirection, BMessages } from '../i18n'
import type { LocalFilterMap } from '../components/filterLocal/localFilter'

export type { BLocale, BDirection, BMessages, BMessageKey, BLocaleOptions } from '../i18n'
export type {
  LocalFilter,
  LocalFilterMap,
  LocalTextFilter,
  LocalNumberFilter,
  LocalListFilter,
  LocalDateFilter,
} from '../components/filterLocal/localFilter'

export type Theme = 'light' | 'dark'

export type Density = 'default' | 'comfortable' | 'compact'

/** How a group row sums up a column: a built-in aggregate, or your own function of the group's rows. */
export type GroupTotal = 'sum' | 'avg' | 'min' | 'max' | 'count' | ((items: Array<object>) => unknown)

export interface TableBorder {
  vertical?: boolean
  horizontal?: boolean
  table?: boolean
  tableBorderRadius?: string | null
}

export interface TableHeader {
  title: string
  key: string
  sortable: boolean
  column?: string
  filterType?: 'number' | 'text' | 'list' | 'id' | 'date'
  list?: Array<object>
  align?: 'start' | 'center' | 'end'
  headerProps?: object
  cellProps?: object
  complex?: boolean
  columns?: Array<string>
  itemTitle?: string
  itemValue?: string
  /** Text filter lookup the input starts on, e.g. `'__icontains'`; falls back to `defaultTextSymbol`. */
  defaultSymbol?: string
  /** Keep the column visible while scrolling sideways, on the inline start or end edge. */
  fixed?: 'start' | 'end'
  /** Start hidden in `BDatatable`; the user can show it from the columns menu, and a saved choice wins. */
  hidden?: boolean
  /** Per-column switch for drag-to-resize; overrides the table's `resizableColumns`. */
  resizable?: boolean
  /** Double-click a cell to edit it; the table emits `update:cell` and leaves saving to you. */
  editable?: boolean | 'text' | 'number'
  /** Shown in this column on each group row when `groupBy` is set. */
  groupTotal?: GroupTotal
  /** Leave the column out of the built-in CSV export (e.g. an actions column). */
  exportable?: boolean
  /** Turns the raw value into what the CSV export writes. */
  exportFormatter?: (value: unknown, item: object) => unknown
}

export interface TableResult {
  results: Array<object>
  count: number
  previous?: string | null
  next?: string | null
  footer?: Record<string, number | string>
}

export type RowClass = string | string[] | Record<string, boolean>

export type RowClassResolver<T = object> = (item: T, index: number) => RowClass

export type SortDirection = 'asc' | 'desc'

export interface BTableSortItem {
  /** The header `key`. */
  column: string
  direction: SortDirection
}

export interface BTableSort {
  /** The first sorted column's header `key`; null when the sort is cleared. */
  column?: string | null
  direction?: SortDirection | null
  /** Every sorted column, in priority order. One entry unless `multiSort` is on. */
  sortBy?: Array<BTableSortItem>
  /** Django-style `ordering` value for `sortBy`, e.g. `'-input_date,branch__name'`. */
  ordering?: string
}

/** What `update:cell` hands back after an inline edit. */
export interface BTableCellEdit {
  item: object
  /** The header `key` of the edited column. */
  key: string
  /** A number for `editable: 'number'` columns (null when emptied), otherwise the typed text. */
  value: unknown
  oldValue: unknown
  index: number
}

export interface BTablePerPage {
  page: number
  perPage: number
}

export interface BTableTextFilter {
  column: string
  symbol: string
  value: string
  columnQuery: string
  complex?: boolean
}

export interface BTableNumberFilter {
  column: string
  symbol: string
  value: string
  columnQuery: string
  complex?: boolean
}

export interface BTableListFilter {
  column: string
  values: unknown[]
}

/** Exact match on the bare column: `columnQuery` is the column itself, no lookup suffix. */
export interface BTableIdFilter {
  column: string
  /** null when the filter is cleared */
  value: string | null
  columnQuery: string
}

/** Dates are 'YYYY-MM-DD'; both are null when the filter is cleared. */
export interface BTableDateFilter {
  column: string
  after: string | null
  before: string | null
  /** `${column}_after` */
  afterQuery: string
  /** `${column}_before` */
  beforeQuery: string
}

/**
 * The filter state persisted to localStorage when `storeFiltersInLocalStorage`
 * is on. Each map is keyed by the header's `column`; a cleared filter drops its
 * entry instead of storing an empty one.
 */
export interface BTableStoredFilters {
  text: Record<string, BTableTextFilter>
  number: Record<string, BTableNumberFilter>
  list: Record<string, BTableListFilter>
  date: Record<string, BTableDateFilter>
  id: Record<string, BTableIdFilter>
  sort: BTableSort | null
}

/**
 * What `filters:restored` hands back on load: the same objects the individual
 * `update:*-filter` / `update:sort` events emit, so the host can feed them
 * through the very same handlers and build its query params in one go.
 */
export interface BTableRestoredFilters {
  text: Array<BTableTextFilter>
  number: Array<BTableNumberFilter>
  list: Array<BTableListFilter>
  date: Array<BTableDateFilter>
  id: Array<BTableIdFilter>
  sort: BTableSort | null
  /** Only when the state came from the URL (`syncFiltersWithUrl`) and it held a page. */
  page?: number
  perPage?: number
}

/**
 * What `update:filters` hands back after a change that touches several filters at
 * once: "Clear filters" on the empty state, applying a saved view. The payload is the
 * complete new state -- clear your filter query params, then apply it the way you
 * apply `filters:restored`.
 */
export interface BTableFiltersChange extends BTableRestoredFilters {
  reason: 'clear-all' | 'view'
}

/** A saved view: everything needed to bring the table back to how it looked. */
export interface BTableView {
  name: string
  filters: BTableStoredFilters
  /** Filters of a `localFilter` table, keyed by header `key`. */
  local: LocalFilterMap
  hidden: Array<string>
  order: Array<string>
  widths: Record<string, number>
}

export default interface BDatatableProps {
  hover?: boolean
  density?: Density
  title?: string | null
  headers?: Array<TableHeader>
  bodySlots?: Array<string>
  apiData?: TableResult
  page?: number
  perPage?: number
  pageCount?: number
  perPageOptions?: Array<number>
  height?: string | null
  showTotals?: boolean
  totalItem?: object
  showSelect?: boolean
  showExpand?: boolean
  useVirtualScroll?: boolean
  loading?: boolean
  fixedHeader?: boolean
  border?: TableBorder
  localSearch?: boolean
  localSort?: boolean
  localFilter?: boolean
  storeTableHeaderInLocalStorage?: boolean
  /** Persist the filter row and the sort column under `tableHeaderLocalStorageName`. */
  storeFiltersInLocalStorage?: boolean
  showResetBtn?: boolean
  showSearchBtn?: boolean
  showPrintBtn?: boolean
  showExportToExcelBtn?: boolean
  exportLoading?: boolean
  showToggleHeaderBtn?: boolean
  showPerPageBtn?: boolean
  showPrevAndNextBtn?: boolean
  tableHeaderLocalStorageName?: string | null
  theme?: Theme
  itemKey?: string
  headerRowBgColor?: string
  filterHeaderRowBgColor?: string
  tableToolbarBgColor?: string
  /** Show a copy button on a cell after hovering it for 300ms; clicking it copies the cell's text. */
  copyOnCellClick?: boolean
  /** Show the full text of a cut-off body cell (e.g. after resizing its column) in a tooltip on hover. Default `true`. */
  cellTooltip?: boolean
  footerClass?: string
  rowClass?: RowClass | RowClassResolver
  defaultTextSymbol?: string
  /**
   * UI language: `'en'` (default), `'ckb'` (Kurdish Sorani) or `'ar'` (Arabic).
   * Region tags such as `'ar-IQ'` are accepted. Falls back to the plugin option.
   */
  locale?: string | null
  /** Text direction; follows the locale when omitted (`ckb` and `ar` render RTL). */
  dir?: BDirection | null
  /** Overrides individual built-in strings, e.g. `{ noResults: 'Nothing here' }`. */
  messages?: Partial<BMessages> | null
  /** Shift+click a header to add it as a further sort column. */
  multiSort?: boolean
  /** Drag a header's edge to resize the column. */
  resizableColumns?: boolean
  /** Arrow keys move between rows; Enter, Space and the arrows act on the focused row. */
  keyboardNavigation?: boolean
  /** Group the loaded rows by this header `key`. */
  groupBy?: string | null
  /** Replaces the rows with an error message and a retry button; `true` shows the built-in message. */
  error?: string | boolean | null
  /** A toolbar button to save and switch between named views. Needs `tableHeaderLocalStorageName`. */
  showViewsBtn?: boolean
  /** Keep filters, sort and page in the URL so a link reopens the same view. */
  syncFiltersWithUrl?: boolean
  /** Query parameter used by `syncFiltersWithUrl`; defaults to `tableHeaderLocalStorageName`, then `table`. */
  urlParamName?: string | null
  /** The Excel button downloads the rows on screen as CSV, instead of emitting `click:export-to-excel`. */
  localExport?: boolean
  /** File name of the built-in export, without extension. */
  exportFileName?: string | null
}
