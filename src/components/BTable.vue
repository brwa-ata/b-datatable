<template>
  <div
    ref="wrapperRef"
    class="b__table-wrapper"
    :dir="dir"
    :class="{
      'b__fixed-header': props.fixedHeader,
      'b__border-vertical': borderConfig.vertical,
      'b__border-horizontal': borderConfig.horizontal,
      'b__border-table': borderConfig.table,
      'b__hover-enabled': props.hover,
      'b__virtual-scroll-enabled': isVirtualScrollEnabled,
      b__resizing: resizingKey !== null,
      [`b__density-${props.density}`]: true,
      [`b__theme-${props.theme}`]: true,
    }"
    :style="{
      ...(props.height ? { height: props.height } : {}),
      ...(borderConfig.tableBorderRadius ? { borderRadius: borderConfig.tableBorderRadius } : {}),
    }"
    @scroll="isVirtualScrollEnabled ? handleScroll($event) : null"
  >
    <!-- search input -->
    <div
      v-if="props.localSearch"
      class="b__search-container"
    >
      <span class="b__search-icon"><SearchIcon /></span>
      <input
        v-model="searchQuery"
        type="text"
        class="b__search-input"
        :placeholder="t('searchPlaceholder')"
      />
      <span
        v-if="searchQuery"
        class="b__clear-icon"
        @click="clearSearch()"
      >
        <TimesCircleIcon />
      </span>
    </div>
    <table
      ref="tableRef"
      class="b__table"
    >
      <thead :class="{ 'b__thead-disabled': props.loading }">
        <slot
          name="headers"
          :columns="orderedHeaders"
          :is-sorted="isSorted"
          :get-sort-icon="getSortIcon"
          :get-sort-index="getSortIndex"
          :get-header-classes="getHeaderClasses"
          :get-header-attrs="getHeaderAttrs"
          :get-cell-attrs="getCellAttrs"
          :get-lead-attrs="getLeadAttrs"
          :is-resizable="isResizable"
          :start-resize="startResize"
          :reset-column-width="resetColumnWidth"
          :toggle-sort="toggleSort"
          :is-all-checked="isAllChecked"
          :is-indeterminate="isIndeterminate"
          :toggle-all-checked="toggleAllChecked"
        >
          <tr>
            <th
              v-if="props.showExpand"
              class="b__expand-th"
              v-bind="getLeadAttrs('expand')"
            />
            <th
              v-if="props.showSelect"
              class="b__select-th"
              v-bind="getLeadAttrs('select')"
            >
              <input
                type="checkbox"
                class="b__select-checkbox"
                :aria-label="t('selectAll')"
                :checked="isAllChecked"
                :indeterminate="isIndeterminate"
                @change="toggleAllChecked"
              />
            </th>
            <th
              v-for="header in orderedHeaders"
              :key="header.key"
              v-bind="headerBindings(header)"
              @click="header.sortable ? toggleSort(header.key, $event) : null"
            >
              <div
                class="b__header-content"
                :style="header.align ? { justifyContent: header.align } : undefined"
              >
                <slot
                  :name="`header.${header.key}`"
                  :header="header"
                >
                  {{ header.title }}
                </slot>
                <span
                  v-if="header.sortable"
                  class="b__sort-icon"
                >
                  <SortUpIcon
                    v-if="sortState[header.key] === 'asc'"
                    class="b__sort-icon-active"
                  />
                  <SortDownIcon
                    v-else-if="sortState[header.key] === 'desc'"
                    class="b__sort-icon-active"
                  />
                  <SortIcon
                    v-else
                    class="b__sort-icon-inactive"
                  />
                  <span
                    v-if="getSortIndex(header.key)"
                    class="b__sort-index"
                  >
                    {{ getSortIndex(header.key) }}
                  </span>
                </span>
              </div>
              <span
                v-if="isResizable(header)"
                class="b__resize-handle"
                role="separator"
                aria-orientation="vertical"
                :aria-label="t('resizeColumn')"
                @pointerdown="startResize($event, header.key)"
                @click.stop
                @dblclick.stop="resetColumnWidth(header.key)"
              />
            </th>
          </tr>
        </slot>

        <tr
          v-if="props.loading"
          class="b__loading-overlay-row"
        >
          <td
            :colspan="props.headers.length + leadingColCount"
            class="b__loading-overlay-cell"
          >
            <div class="b__loading-progress-bar">
              <div class="b__loading-progress-indicator"></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody
        :class="{ 'b__tbody-disabled': props.loading }"
        @keydown="onBodyKeydown"
      >
        <template v-if="props.loading && !props.items.length">
          <tr>
            <td
              :colspan="props.headers.length + leadingColCount"
              class="b__loading-cell"
            >
              <div class="b__loading-container">
                <div class="b__loading-progress-bar">
                  <div class="b__loading-progress-indicator"></div>
                </div>
              </div>
            </td>
          </tr>
        </template>

        <template v-else-if="props.error && !props.loading">
          <tr>
            <td
              :colspan="props.headers.length + leadingColCount"
              class="b__state-cell"
            >
              <slot
                name="error"
                :error="props.error"
                :retry="retry"
              >
                <div class="b__state b__state--error">
                  <span>{{ typeof props.error === 'string' ? props.error : t('loadFailed') }}</span>
                  <button
                    type="button"
                    class="b__state-btn"
                    @click="retry"
                  >
                    {{ t('retry') }}
                  </button>
                </div>
              </slot>
            </td>
          </tr>
        </template>

        <template v-else-if="displayRows.length">
          <!-- Virtual scroll spacer (top) -->
          <tr
            v-if="isVirtualScrollEnabled && virtualScrollState.startIndex > 0"
            class="b__virtual-spacer"
          >
            <td
              :colspan="props.headers.length + leadingColCount"
              :style="{
                height: virtualScrollState.startIndex * currentRowHeight + 'px',
                padding: 0,
                border: 'none',
              }"
            ></td>
          </tr>

          <!-- Rendered rows (virtual or all) -->
          <template
            v-for="(row, offset) in visibleRows"
            :key="row.key"
          >
            <!-- group row (groupBy) -->
            <tr
              v-if="row.type === 'group'"
              class="b__group-row"
              :class="{ 'b__row--active': activeRow === rowPosition(offset) }"
              :data-b-row="rowPosition(offset)"
              :tabindex="rowTabindex(offset)"
              :aria-expanded="!row.collapsed"
              @click="toggleGroup(row.groupKey, rowPosition(offset))"
            >
              <td
                :colspan="groupLabelSpan + leadingColCount"
                class="b__group-label-cell"
              >
                <div class="b__group-label">
                  <span
                    class="b__group-chevron"
                    :class="{ 'b__group-chevron--open': !row.collapsed }"
                    aria-hidden="true"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18"></path>
                    </svg>
                  </span>
                  <slot
                    name="group-header"
                    :value="row.value"
                    :items="row.items"
                    :count="row.items.length"
                    :collapsed="row.collapsed"
                  >
                    <span class="b__group-title">{{ groupTitle }}:</span>
                    <span class="b__group-value">{{ formatGroupValue(row.value) }}</span>
                  </slot>
                  <span class="b__group-count">{{ row.items.length.toLocaleString() }}</span>
                </div>
              </td>
              <td
                v-for="header in groupTotalHeaders"
                :key="header.key"
                v-bind="getCellAttrs(header)"
                :style="header.align ? { textAlign: header.align } : undefined"
              >
                <template v-if="header.groupTotal">{{ formatAggregate(aggregate(header, row.items)) }}</template>
              </td>
            </tr>

            <template v-else>
              <tr
                v-bind="resolveRowProps(row.item, row.index)"
                :class="[
                  resolveRowClass(row.item, row.index),
                  {
                    'b__row--active': activeRow === rowPosition(offset),
                    'b__row--selected': props.showSelect && checkedSet.has(row.item),
                  },
                ]"
                :data-b-row="rowPosition(offset)"
                :tabindex="rowTabindex(offset)"
                :aria-selected="props.showSelect ? checkedSet.has(row.item) : undefined"
                @click="onRowClick($event, row.item, rowPosition(offset), row.index)"
                @dblclick="onRowDblClick($event, row.item, row.index)"
              >
                <td
                  v-if="props.showExpand"
                  class="b__expand-td"
                  v-bind="getLeadAttrs('expand')"
                >
                  <button
                    class="b__expand-btn"
                    :class="{ 'b__expand-btn--expanded': isRowExpanded(row.item) }"
                    type="button"
                    tabindex="-1"
                    :aria-label="t('expandRow')"
                    :aria-expanded="isRowExpanded(row.item)"
                    @click="toggleExpand(row.item)"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      color="currentColor"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18"></path>
                    </svg>
                  </button>
                </td>
                <td
                  v-if="props.showSelect"
                  class="b__select-td"
                  v-bind="getLeadAttrs('select')"
                >
                  <input
                    :id="`b__table-checkbox-${row.item[props.itemKey]}`"
                    type="checkbox"
                    class="b__select-checkbox"
                    tabindex="-1"
                    :aria-label="t('selectRow')"
                    :checked="checkedRows.includes(row.item)"
                    @change="toggleRowCheck(row.item)"
                  />
                </td>
                <td
                  v-for="header in orderedHeaders"
                  :key="header.key"
                  v-bind="bodyCellBindings(header)"
                  :style="header.align ? { textAlign: header.align } : undefined"
                  @mouseenter="onCellEnter($event, row.item, header.key)"
                  @mouseleave="onCellLeave(row.item, header.key)"
                  @mousedown="hideCellTooltip"
                >
                  <input
                    v-if="isEditing(row.item, header.key)"
                    v-model="editing.draft"
                    class="b__cell-editor"
                    :type="header.editable === 'number' ? 'number' : 'text'"
                    :aria-label="header.title"
                    @keydown.enter.prevent="commitEdit"
                    @keydown.esc.prevent="cancelEdit"
                    @keydown.tab="commitEdit"
                    @blur="commitEdit"
                    @click.stop
                    @dblclick.stop
                  />
                  <slot
                    v-else
                    :name="`item.${header.key}`"
                    :item="row.item"
                    :index="row.index"
                    :value="getCellValue(row.item, header.key)"
                  >
                    {{ getCellValue(row.item, header.key) }}
                  </slot>
                  <button
                    v-if="isCopyTarget(row.item, header.key)"
                    type="button"
                    class="b__cell-copy"
                    :class="{ 'b__cell-copy--done': isCopied(row.item, header.key) }"
                    tabindex="-1"
                    :title="isCopied(row.item, header.key) ? t('copied') : t('copy')"
                    :aria-label="isCopied(row.item, header.key) ? t('copied') : t('copy')"
                    @click.stop="onCopyClick($event, row.item, header.key)"
                    @dblclick.stop
                  >
                    <svg
                      v-if="isCopied(row.item, header.key)"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M5 13l4 4L19 7"></path>
                    </svg>
                    <svg
                      v-else
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <rect
                        x="9"
                        y="9"
                        width="12"
                        height="12"
                        rx="2"
                      ></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                  </button>
                </td>
              </tr>
              <tr
                v-if="props.showExpand && isRowExpanded(row.item)"
                class="b__expanded-row"
              >
                <td
                  :colspan="props.headers.length + leadingColCount"
                  class="b__expanded-row-cell"
                >
                  <slot
                    name="b-expanded-row"
                    :item="row.item"
                    :index="row.index"
                  />
                </td>
              </tr>
            </template>
          </template>

          <!-- Virtual scroll spacer (bottom) -->
          <tr
            v-if="isVirtualScrollEnabled && virtualScrollState.endIndex < displayRows.length"
            class="b__virtual-spacer"
          >
            <td
              :colspan="props.headers.length + leadingColCount"
              :style="{
                height: (displayRows.length - virtualScrollState.endIndex) * currentRowHeight + 'px',
                padding: 0,
                border: 'none',
              }"
            ></td>
          </tr>
        </template>

        <template v-else>
          <tr>
            <td
              :colspan="props.headers.length + leadingColCount"
              class="b__no-results-text"
            >
              <slot name="no-results-text">{{ t('noResults') }}</slot>
            </td>
          </tr>
        </template>
      </tbody>
      <tfoot>
        <slot
          name="footer"
          :columns="orderedHeaders"
          :get-cell-attrs="getCellAttrs"
          :get-lead-attrs="getLeadAttrs"
        ></slot>
      </tfoot>
    </table>
    <Teleport to="body">
      <div
        v-if="tooltip.visible"
        ref="tooltipRef"
        class="b__cell-tooltip"
        :class="`b__cell-tooltip--${props.theme}`"
        :dir="dir"
        role="tooltip"
        :style="{ top: `${tooltip.top}px`, left: `${tooltip.left}px`, fontFamily: tooltip.font }"
      >
        {{ tooltip.text }}
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick, mergeProps } from 'vue'
import { SearchIcon, TimesCircleIcon, SortIcon, SortUpIcon, SortDownIcon } from './icons'
import { provideLocale } from '../i18n'
import { pinOrder } from './columns'

const props = defineProps({
  headers: { type: Array, required: true, default: () => [] },
  items: { type: Array, required: true, default: () => [] },
  height: { type: String, default: null },
  fixedHeader: { type: Boolean, default: false },
  border: {
    type: Object,
    default: () => ({ vertical: false, horizontal: true, table: false, tableBorderRadius: null }),
  },
  hover: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  localSort: { type: Boolean, default: false },
  localSearch: { type: Boolean, default: false },
  useVirtualScroll: { type: Boolean, default: true },
  rowProps: { type: [Object, Function], default: () => {} },
  // Class(es) applied to each body row. Accepts a string/array/object, or a
  // function receiving the row data: (item, index) => string | string[] | object
  rowClass: { type: [String, Array, Object, Function], default: '' },
  itemKey: { type: String, default: 'id' },
  loadingText: { type: String, default: 'Loading...' },
  theme: {
    type: String,
    default: 'light',
    validator: (value) => ['light', 'dark'].includes(value),
  },
  density: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'comfortable', 'compact'].includes(value),
  },
  virtualScrollBuffer: { type: Number, default: 5 }, // Extra rows to render above/below viewport
  showExpand: { type: Boolean, default: false },
  showSelect: { type: Boolean, default: false },
  // When true, a single click on a cell copies its displayed text to the clipboard (with a flash animation)
  copyOnCellClick: { type: Boolean, default: false },
  // Hovering a body cell whose text is cut off (e.g. after resizing its column) shows the full text in a tooltip.
  cellTooltip: { type: Boolean, default: true },
  // The sort to show as already applied, e.g. { column: 'id', direction: 'desc' }, or with
  // several columns { sortBy: [{ column, direction }, ...] }. BDatatable feeds its restored
  // sort through here; null clears the indicator.
  initialSort: { type: Object, default: null },
  // Shift+click a header to add it as a further sort column instead of replacing the sort.
  multiSort: { type: Boolean, default: false },
  // Drag a header's edge to resize its column (a header's own `resizable` wins).
  resizableColumns: { type: Boolean, default: false },
  // Column widths in px by header key, e.g. restored from storage; resizing emits `update:column-widths`.
  columnWidths: { type: Object, default: null },
  // Arrow keys move between rows; Enter clicks, Space selects, Left/Right collapse/expand.
  keyboardNavigation: { type: Boolean, default: true },
  // Group the rows by this header key, with a collapsible row (and optional totals) per group.
  groupBy: { type: String, default: null },
  // Show an error in place of the rows: a message string, or true for the built-in one.
  error: { type: [String, Boolean], default: null },
  // 'en' | 'ckb' | 'ar'. Left unset, BTable follows the BDatatable around it (or the plugin option).
  locale: { type: String, default: null },
  // 'ltr' | 'rtl'. Left unset, it follows the locale.
  dir: { type: String, default: null, validator: (value) => value === null || ['ltr', 'rtl'].includes(value) },
  // Overrides individual built-in strings, e.g. { noResults: 'Nothing here' }
  messages: { type: Object, default: null },
})

const { t, dir } = provideLocale(() => ({ locale: props.locale, dir: props.dir, messages: props.messages }))

const emit = defineEmits([
  'update:sort',
  'update:sort-state',
  'update:currentItems',
  'update:expanded',
  'row:expand',
  'update:checked',
  'update:column-widths',
  'update:cell',
  'click:row',
  'db-click:row',
  'click:retry',
])

const borderConfig = computed(() => ({
  vertical: false,
  horizontal: true,
  table: false,
  tableBorderRadius: null,
  ...props.border,
}))

// ============================================
// Column order (pinned columns first / last)
// ============================================
// A pinned column has to sit at the edge it sticks to, or it would slide over the
// columns between it and that edge. The rest keep the order they were given in.
const orderedHeaders = computed(() => pinOrder(props.headers))

// ============================================
// Sort (single, or several columns with multiSort)
// ============================================
// Sorted columns in priority order: [{ column: headerKey, direction: 'asc' | 'desc' }].
const sortBy = ref([])

// Direction by header key, for the templates.
const sortState = computed(() => Object.fromEntries(sortBy.value.map((s) => [s.column, s.direction])))

function normalizeSort(val) {
  if (!val) return []
  if (Array.isArray(val.sortBy) && val.sortBy.length) {
    return val.sortBy
      .filter((s) => s?.column && (s.direction === 'asc' || s.direction === 'desc'))
      .map((s) => ({ column: s.column, direction: s.direction }))
  }
  return val.column && val.direction ? [{ column: val.column, direction: val.direction }] : []
}

// Follow `initialSort` rather than reading it once: BDatatable rewrites it when a
// stored sort is restored on load, when a saved view is applied, and clears it when
// the reset button is pressed. A click on a header sets the same value here first,
// so this only ever re-applies.
watch(
  () => props.initialSort,
  (val) => {
    sortBy.value = normalizeSort(val)
  },
  { immediate: true, deep: true },
)

/** `'-input_date,branch__name'`: Django's `ordering`, with dot keys turned into lookups. */
function toOrdering(list) {
  return list.map((s) => `${s.direction === 'desc' ? '-' : ''}${String(s.column).replaceAll('.', '__')}`).join(',')
}

function sortPayload(list) {
  return {
    column: list[0]?.column ?? null,
    direction: list[0]?.direction ?? null,
    sortBy: list.map((s) => ({ ...s })),
    ordering: toOrdering(list),
  }
}

// Expanded rows
const expandedRows = ref([])

function isRowExpanded(item) {
  return expandedRows.value.includes(item)
}

function toggleExpand(item) {
  const index = expandedRows.value.indexOf(item)
  if (index === -1) {
    expandedRows.value.push(item)
    emit('row:expand', { item, expanded: true })
  } else {
    expandedRows.value.splice(index, 1)
    emit('row:expand', { item, expanded: false })
  }

  emit('update:expanded', expandedRows.value)
}
// Checked rows (selection)
const checkedRows = ref([])
// Constant-time lookup for the per-row "selected" class.
const checkedSet = computed(() => new Set(checkedRows.value))

const isAllChecked = computed(
  () => processedItems.value.length > 0 && checkedRows.value.length === processedItems.value.length,
)

const isIndeterminate = computed(
  () => checkedRows.value.length > 0 && checkedRows.value.length < processedItems.value.length,
)

function toggleRowCheck(item) {
  const idx = checkedRows.value.indexOf(item)
  if (idx === -1) {
    item.is_checked = true
    checkedRows.value.push(item)
  } else {
    item.is_checked = false
    checkedRows.value.splice(idx, 1)
  }
  emit('update:checked', [...checkedRows.value])
}

function toggleAllChecked() {
  if (isAllChecked.value) {
    checkedRows.value.forEach((item) => {
      item.is_checked = false
    })
    checkedRows.value = []
  } else {
    processedItems.value.forEach((item) => {
      item.is_checked = true
    })
    checkedRows.value = [...processedItems.value]
  }
  emit('update:checked', [...checkedRows.value])
}

/** Unchecks every row (BDatatable's bulk action bar calls this). */
function clearChecked() {
  if (!checkedRows.value.length) return
  checkedRows.value.forEach((item) => {
    item.is_checked = false
  })
  checkedRows.value = []
  emit('update:checked', [])
}

// ============================================
// Row click / double-click
// ============================================
// A double-click also fires two `click` events, so the single-click emit is
// deferred; a `dblclick` cancels the pending single click.
const CLICK_DELAY = 220
let rowClickTimer = null

// True when the click originated from (or inside) an interactive control, so we
// skip row events and editing for checkboxes, expand/action buttons, links, etc.
function isInteractiveTarget(el, boundary) {
  let node = el
  while (node && node !== boundary) {
    if (node.nodeType === 1) {
      const tag = node.tagName
      if (['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL', 'OPTION'].includes(tag)) return true
      if (node.isContentEditable) return true
      if (node.getAttribute && node.getAttribute('role') === 'button') return true
    }
    node = node.parentElement
  }
  return false
}

function onRowClick(event, item, position, index) {
  if (isInteractiveTarget(event.target, event.currentTarget)) return
  activeRow.value = position

  if (rowClickTimer) clearTimeout(rowClickTimer)
  rowClickTimer = null

  // A click on an editable cell edits it right away instead of reaching the host.
  const header = editableHeaderAt(event.target)
  if (header) {
    startEdit(item, header, index)
    return
  }

  rowClickTimer = setTimeout(() => {
    rowClickTimer = null
    emit('click:row', item)
  }, CLICK_DELAY)
}

function editableHeaderAt(target) {
  const cell = target.closest ? target.closest('td[data-b-col]') : null
  const header = cell ? headerByKey.value.get(cell.getAttribute('data-b-col')) : null
  return header?.editable ? header : null
}

function onRowDblClick(event, item, index) {
  if (isInteractiveTarget(event.target, event.currentTarget)) return

  // Cancel the pending single-click so only the double-click event fires.
  if (rowClickTimer) {
    clearTimeout(rowClickTimer)
    rowClickTimer = null
  }

  // Editable cells already opened their editor on the first click.
  const header = editableHeaderAt(event.target)
  if (header) {
    if (!isEditing(item, header.key)) startEdit(item, header, index)
    return
  }
  emit('db-click:row', item)
}

// ============================================
// Copy button (`copyOnCellClick`)
// ============================================
// Hovering a cell for COPY_HOVER_DELAY shows a copy button in it; clicking the
// button copies the cell's text and swaps the icon for a check for COPIED_MS.
// Only one cell has the button at a time.
const COPY_HOVER_DELAY = 300
const COPIED_MS = 1500
const copyTarget = ref(null) // { item, key }
const copiedTarget = ref(null) // { item, key }
let copyHoverTimer = null
let copiedTimer = null

const sameCell = (target, item, key) => target !== null && target.item === item && target.key === key

function isCopyTarget(item, key) {
  return sameCell(copyTarget.value, item, key) && !isEditing(item, key)
}

function isCopied(item, key) {
  return sameCell(copiedTarget.value, item, key)
}

function onCellEnter(event, item, key) {
  scheduleCellTooltip(event.currentTarget, item, key)
  if (!props.copyOnCellClick) return
  clearTimeout(copyHoverTimer)
  const cell = event.currentTarget
  copyHoverTimer = setTimeout(() => {
    copyHoverTimer = null
    // Nothing to copy in an empty cell.
    if ((cell.innerText || '').trim()) copyTarget.value = { item, key }
  }, COPY_HOVER_DELAY)
}

function onCellLeave(item, key) {
  hideCellTooltip()
  if (!props.copyOnCellClick) return
  clearTimeout(copyHoverTimer)
  copyHoverTimer = null
  if (sameCell(copyTarget.value, item, key)) copyTarget.value = null
}

function onCopyClick(event, item, key) {
  const cell = event.currentTarget.closest('td')
  // The button is icon-only, so the cell's text is the value as it is displayed.
  const text = (cell?.innerText || '').trim()
  if (!text) return
  copyToClipboard(text)
  copiedTarget.value = { item, key }
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => (copiedTarget.value = null), COPIED_MS)
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return
    }
  } catch {
    // fall through to the legacy path below
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '-9999px'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  } catch {
    // clipboard unavailable — nothing more we can do
  }
}

// ============================================
// Overflow tooltip (`cellTooltip`)
// ============================================
// Hovering a body cell for TOOLTIP_DELAY shows its full text, but only when the text
// does not fit (the cell, or an element a slot rendered inside it, is cut short).
// The tooltip is teleported to <body> so the scrolling wrapper does not clip it.
const TOOLTIP_DELAY = 500
const TOOLTIP_GAP = 6
const TOOLTIP_MARGIN = 8
const tooltip = ref({ visible: false, text: '', top: 0, left: 0, font: '' })
const tooltipRef = ref(null)
let tooltipTimer = null

const overflows = (el) => el.scrollWidth - el.clientWidth > 1 || el.scrollHeight - el.clientHeight > 1

function isTruncated(cell) {
  if (cell.scrollWidth - cell.clientWidth > 1) return true
  for (const el of cell.querySelectorAll('*')) {
    if (el.clientWidth > 0 && overflows(el) && getComputedStyle(el).overflow !== 'visible') return true
  }
  return false
}

function scheduleCellTooltip(cell, item, key) {
  if (!props.cellTooltip) return
  clearTimeout(tooltipTimer)
  tooltipTimer = setTimeout(async () => {
    tooltipTimer = null
    if (isEditing(item, key) || !cell.isConnected || !isTruncated(cell)) return
    const text = (cell.innerText || '').trim()
    if (!text) return
    // Outside the table, so it takes the cell's font instead of the page's.
    tooltip.value = { visible: true, text, top: -9999, left: -9999, font: getComputedStyle(cell).fontFamily }
    await nextTick()
    positionCellTooltip(cell)
  }, TOOLTIP_DELAY)
}

// Above the cell, aligned to its start edge; below it when there is no room above.
// Kept inside the viewport horizontally.
function positionCellTooltip(cell) {
  const tip = tooltipRef.value
  if (!tip || !cell.isConnected) return hideCellTooltip()
  const rect = cell.getBoundingClientRect()
  const { width, height } = tip.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  let top = rect.top - height - TOOLTIP_GAP
  if (top < TOOLTIP_MARGIN) top = rect.bottom + TOOLTIP_GAP
  let left = dir.value === 'rtl' ? rect.right - width : rect.left
  left = Math.max(TOOLTIP_MARGIN, Math.min(left, vw - width - TOOLTIP_MARGIN))
  tooltip.value = { ...tooltip.value, top, left }
}

function hideCellTooltip() {
  clearTimeout(tooltipTimer)
  tooltipTimer = null
  if (tooltip.value.visible) tooltip.value = { visible: false, text: '', top: 0, left: 0, font: '' }
}

// The tooltip is fixed to the viewport, so any scroll would leave it behind.
onMounted(() => window.addEventListener('scroll', hideCellTooltip, true))
onUnmounted(() => {
  window.removeEventListener('scroll', hideCellTooltip, true)
  clearTimeout(tooltipTimer)
})

const searchQuery = ref('')

// Virtual scroll state
const wrapperRef = ref(null)
const tableRef = ref(null)
const virtualScrollState = ref({
  startIndex: 0,
  endIndex: 0,
})

// Row heights based on density
const rowHeightMap = {
  default: 52,
  comfortable: 44,
  compact: 36,
}

// Computed row height based on density prop
const rowHeight = computed(() => rowHeightMap[props.density] || 52)

// Expose row height for template (returns the value directly)
const currentRowHeight = computed(() => rowHeight.value)

// Check if virtual scroll should be enabled
const isVirtualScrollEnabled = computed(() => !!props.height && props.useVirtualScroll)

function clearSearch() {
  searchQuery.value = ''
}

// Helper function to check if a column is sorted
function isSorted(columnKey) {
  return sortState.value[columnKey] || null
}

// Helper function to get sort icon component for a column
function getSortIcon(columnKey) {
  const state = sortState.value[columnKey]
  if (state === 'asc') {
    return { component: SortUpIcon, class: 'b__sort-icon-active' }
  } else if (state === 'desc') {
    return { component: SortDownIcon, class: 'b__sort-icon-active' }
  }
  return { component: SortIcon, class: 'b__sort-icon-inactive' }
}

/** 1-based priority of a sorted column, only when more than one column is sorted. */
function getSortIndex(columnKey) {
  if (sortBy.value.length < 2) return null
  const index = sortBy.value.findIndex((s) => s.column === columnKey)
  return index === -1 ? null : index + 1
}

// Helper function to get header classes for a column
function getHeaderClasses(column) {
  return {
    b__sortable: column.sortable,
  }
}

function toggleSort(columnKey, event) {
  // The click that ends a column resize lands on the header too: it is not a sort.
  if (Date.now() - lastResizeEnd < 250) return

  const current = sortState.value[columnKey]
  // Cycle through: none -> asc -> desc -> none
  const next = !current ? 'asc' : current === 'asc' ? 'desc' : null

  let list
  if (props.multiSort && event?.shiftKey) {
    // Shift+click: change this column in place, or add it as the lowest priority.
    if (current) {
      list = next
        ? sortBy.value.map((s) => (s.column === columnKey ? { column: columnKey, direction: next } : s))
        : sortBy.value.filter((s) => s.column !== columnKey)
    } else {
      list = [...sortBy.value, { column: columnKey, direction: 'asc' }]
    }
  } else {
    list = next ? [{ column: columnKey, direction: next }] : []
  }

  sortBy.value = list
  emit('update:sort-state', sortPayload(list))

  // Emit the sort event to parent (for remote sorting)
  if (!props.localSort) {
    emit('update:sort', sortPayload(list))
  }
}

// Resolve a header key against an item, supporting dot-notation paths (e.g. "branch.name").
function getCellValue(item, key) {
  if (item === null || item === undefined || key === null || key === undefined) return undefined
  if (key in item) return item[key]
  // Stop at undefined too: once one link is missing (a row with no `location`
  // under "location.city.name") the next would read off undefined
  return String(key)
    .split('.')
    .reduce((acc, part) => (acc === null || acc === undefined ? undefined : acc[part]), item)
}

// Computed property for filtered items (search)
const filteredItems = computed(() => {
  if (!props.localSearch || !searchQuery.value.trim()) {
    return props.items
  }

  const query = searchQuery.value.toLowerCase().trim()

  return props.items.filter((item) => {
    // Search across all header keys
    return props.headers.some((header) => {
      const value = getCellValue(item, header.key)
      if (value === null || value === undefined) return false
      return String(value).toLowerCase().includes(query)
    })
  })
})

function compareValues(aValue, bValue) {
  // Empty values sink to the bottom whatever the direction
  const aEmpty = aValue === null || aValue === undefined
  const bEmpty = bValue === null || bValue === undefined
  if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1

  const aNum = Number(aValue)
  const bNum = Number(bValue)
  if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum
  return String(aValue).localeCompare(String(bValue))
}

// Computed property for sorted items (local sort): each sorted column breaks the
// ties left by the ones before it.
const sortedItems = computed(() => {
  if (!props.localSort || !sortBy.value.length) {
    return filteredItems.value
  }

  const criteria = sortBy.value
  return [...filteredItems.value].sort((a, b) => {
    for (const { column, direction } of criteria) {
      const aValue = getCellValue(a, column)
      const bValue = getCellValue(b, column)
      const comparison = compareValues(aValue, bValue)
      if (comparison === 0) continue
      const emptyInvolved = aValue === null || aValue === undefined || bValue === null || bValue === undefined
      return direction === 'asc' || emptyInvolved ? comparison : -comparison
    }
    return 0
  })
})

// Final processed items (after search and sort)
const processedItems = computed(() => {
  return sortedItems.value
})

// ============================================
// Grouping (groupBy)
// ============================================
// The body renders `displayRows`: item rows, plus one group row ahead of each group
// when `groupBy` is set. Virtual scroll and keyboard navigation both count in rows of
// this list, so a group row takes a slot like any other row.
const collapsedGroups = ref(new Set())

watch(
  () => props.groupBy,
  () => {
    collapsedGroups.value = new Set()
  },
)

const headerByKey = computed(() => new Map(props.headers.map((header) => [header.key, header])))

const groupTitle = computed(() => headerByKey.value.get(props.groupBy)?.title ?? props.groupBy)

const displayRows = computed(() => {
  const items = processedItems.value
  if (!props.groupBy) {
    return items.map((item, index) => ({ type: 'item', key: `i:${index}`, item, index }))
  }

  // Groups keep the order their first row has, so sorting by the grouped column
  // orders the groups too.
  const groups = new Map()
  items.forEach((item, index) => {
    const value = getCellValue(item, props.groupBy)
    const groupKey = value === null || value === undefined ? '' : String(value)
    let group = groups.get(groupKey)
    if (!group) {
      group = { value, rows: [] }
      groups.set(groupKey, group)
    }
    group.rows.push({ type: 'item', key: `i:${index}`, item, index })
  })

  const rows = []
  for (const [groupKey, group] of groups) {
    const collapsed = collapsedGroups.value.has(groupKey)
    rows.push({
      type: 'group',
      key: `g:${groupKey}`,
      groupKey,
      value: group.value,
      items: group.rows.map((row) => row.item),
      collapsed,
    })
    if (!collapsed) rows.push(...group.rows)
  }
  return rows
})

function toggleGroup(groupKey, position) {
  const next = new Set(collapsedGroups.value)
  if (next.has(groupKey)) next.delete(groupKey)
  else next.add(groupKey)
  collapsedGroups.value = next
  if (position !== undefined) activeRow.value = position
}

// The group label spans every column up to the first one that shows a total.
const groupLabelSpan = computed(() => {
  const firstTotal = orderedHeaders.value.findIndex((header) => header.groupTotal)
  return firstTotal === -1 ? orderedHeaders.value.length : Math.max(firstTotal, 1)
})

const groupTotalHeaders = computed(() => orderedHeaders.value.slice(groupLabelSpan.value))

function formatGroupValue(value) {
  return value === null || value === undefined || value === '' ? '—' : value
}

function aggregate(header, items) {
  const total = header.groupTotal
  if (typeof total === 'function') return total(items)
  if (total === 'count') return items.length

  const numbers = items.map((item) => Number(getCellValue(item, header.key))).filter((n) => !Number.isNaN(n))
  if (!numbers.length) return null
  switch (total) {
    case 'sum':
      return numbers.reduce((acc, n) => acc + n, 0)
    case 'avg':
      return numbers.reduce((acc, n) => acc + n, 0) / numbers.length
    case 'min':
      return Math.min(...numbers)
    case 'max':
      return Math.max(...numbers)
    default:
      return null
  }
}

function formatAggregate(value) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'number') return value.toLocaleString('en-us', { maximumFractionDigits: 2 })
  return value
}

// Number of leading fixed columns (expand + select)
const leadingColCount = computed(() => (props.showExpand ? 1 : 0) + (props.showSelect ? 1 : 0))

// Attributes bound on a body row, resolved per row when `rowProps` is a function
function resolveRowProps(item, index) {
  const rowProps = typeof props.rowProps === 'function' ? props.rowProps(item, index) : props.rowProps
  return rowProps || {}
}

// Class(es) applied to a body row, resolved per row when `rowClass` is a function
function resolveRowClass(item, index) {
  return typeof props.rowClass === 'function' ? props.rowClass(item, index) : props.rowClass
}

// ============================================
// Pinned columns (header `fixed: 'start' | 'end'`)
// ============================================
// Each pinned cell is `position: sticky` with an inline offset equal to the widths
// of the pinned cells between it and its edge. Those widths are only known once
// rendered, so they are measured from the first header row and re-measured whenever
// a header cell changes size (content, resizing, density, a column shown or hidden).
const pinOffsets = ref({})
const leadOffsets = ref({})

const hasStartPins = computed(() => orderedHeaders.value.some((header) => header.fixed === 'start'))
const hasPins = computed(() => orderedHeaders.value.some((header) => header.fixed))

const lastStartPin = computed(() => [...orderedHeaders.value].reverse().find((h) => h.fixed === 'start')?.key)
const firstEndPin = computed(() => orderedHeaders.value.find((h) => h.fixed === 'end')?.key)

function headerRowCells() {
  const row = tableRef.value?.querySelector('thead > tr')
  return row ? [...row.children] : []
}

function sameOffsets(a, b) {
  const aKeys = Object.keys(a)
  return aKeys.length === Object.keys(b).length && aKeys.every((key) => a[key] === b[key])
}

function measurePins() {
  if (!hasPins.value) {
    if (Object.keys(pinOffsets.value).length) pinOffsets.value = {}
    if (Object.keys(leadOffsets.value).length) leadOffsets.value = {}
    return
  }
  const cells = headerRowCells()
  const width = (cell) => cell.getBoundingClientRect().width
  const offsets = {}
  const leads = {}

  let start = 0
  for (const cell of cells) {
    const lead = cell.getAttribute('data-b-lead')
    const key = cell.getAttribute('data-b-key')
    if (lead && hasStartPins.value) {
      leads[lead] = start
      start += width(cell)
    } else if (key && headerByKey.value.get(key)?.fixed === 'start') {
      offsets[key] = start
      start += width(cell)
    }
  }

  let end = 0
  for (const cell of [...cells].reverse()) {
    const key = cell.getAttribute('data-b-key')
    if (key && headerByKey.value.get(key)?.fixed === 'end') {
      offsets[key] = end
      end += width(cell)
    }
  }

  if (!sameOffsets(offsets, pinOffsets.value)) pinOffsets.value = offsets
  if (!sameOffsets(leads, leadOffsets.value)) leadOffsets.value = leads
}

let headerObserver = null

function observeHeaderCells() {
  headerObserver?.disconnect()
  if (typeof ResizeObserver === 'undefined') return measurePins()
  if (!hasPins.value) return measurePins()
  headerObserver = headerObserver ?? new ResizeObserver(() => measurePins())
  headerRowCells().forEach((cell) => headerObserver.observe(cell))
  measurePins()
}

watch(
  () => [orderedHeaders.value, props.showExpand, props.showSelect],
  () => nextTick(observeHeaderCells),
  { flush: 'post' },
)

function pinAttrs(fixed, offset, edge) {
  if (!fixed || offset === undefined) return null
  return {
    class: ['b__pinned', `b__pinned--${fixed}`, { 'b__pinned--edge': edge }],
    style: fixed === 'start' ? { insetInlineStart: `${offset}px` } : { insetInlineEnd: `${offset}px` },
  }
}

// ============================================
// Column widths (resizing)
// ============================================
const MIN_COLUMN_WIDTH = 48
const widths = ref({ ...(props.columnWidths || {}) })
const resizingKey = ref(null)
let lastResizeEnd = 0

watch(
  () => props.columnWidths,
  (val) => {
    widths.value = { ...(val || {}) }
  },
)

function isResizable(header) {
  return header.resizable ?? props.resizableColumns
}

function widthStyle(key) {
  const width = widths.value[key]
  return width ? { width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` } : null
}

function startResize(event, key) {
  if (event.button !== undefined && event.button !== 0) return
  event.preventDefault()
  event.stopPropagation()

  const cell = event.currentTarget.closest('th')
  if (!cell) return
  const startWidth = cell.getBoundingClientRect().width
  const startX = event.clientX
  // In RTL the column grows towards the left, so the pointer moves the other way.
  const sign = dir.value === 'rtl' ? -1 : 1
  resizingKey.value = key

  const onMove = (moveEvent) => {
    const next = Math.max(MIN_COLUMN_WIDTH, Math.round(startWidth + sign * (moveEvent.clientX - startX)))
    if (widths.value[key] !== next) widths.value = { ...widths.value, [key]: next }
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    resizingKey.value = null
    lastResizeEnd = Date.now()
    emit('update:column-widths', { ...widths.value })
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
}

/** Back to the width the content asks for (double-click on the resize handle). */
function resetColumnWidth(key) {
  if (!(key in widths.value)) return
  const next = { ...widths.value }
  delete next[key]
  widths.value = next
  lastResizeEnd = Date.now()
  emit('update:column-widths', { ...next })
}

// ============================================
// Cell attributes shared with BDatatable's header / filter / footer rows
// ============================================

/** Attributes for a header `<th>`: pinning, width, sort state, keyboard access. */
function getHeaderAttrs(header) {
  const key = header.key
  const pin = pinAttrs(header.fixed, pinOffsets.value[key], key === lastStartPin.value || key === firstEndPin.value)
  const sorted = sortState.value[key]
  return {
    'data-b-key': key,
    class: [
      { b__sortable: header.sortable, b__resizable: isResizable(header), 'b__col-sized': !!widths.value[key] },
      pin?.class,
    ],
    style: [pin?.style, widthStyle(key)],
    tabindex: header.sortable && props.keyboardNavigation ? 0 : undefined,
    'aria-sort': header.sortable
      ? sorted === 'asc'
        ? 'ascending'
        : sorted === 'desc'
          ? 'descending'
          : 'none'
      : undefined,
    onKeydown: header.sortable
      ? (event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            toggleSort(key, event)
          }
        }
      : undefined,
  }
}

/**
 * Attributes for any other cell of a column (filter row, body, footer). `clip`
 * truncates the content to a resized width; the filter row leaves it off so its
 * dropdown menus are not cut off.
 */
function getCellAttrs(header, clip = false) {
  const key = header.key
  const pin = pinAttrs(header.fixed, pinOffsets.value[key], key === lastStartPin.value || key === firstEndPin.value)
  const sized = !!widths.value[key]
  return {
    'data-b-col': key,
    class: [{ 'b__col-sized': sized && clip, 'b__cell--editable': clip && !!header.editable }, pin?.class],
    style: [pin?.style, widthStyle(key)],
  }
}

/** Attributes for the expand / select cells, pinned along with start-pinned columns. */
function getLeadAttrs(which) {
  const pin = hasStartPins.value ? pinAttrs('start', leadOffsets.value[which], false) : null
  return { 'data-b-lead': which, class: pin?.class, style: pin?.style }
}

function headerBindings(header) {
  return mergeProps(header.headerProps || {}, getHeaderAttrs(header))
}

function bodyCellBindings(header) {
  return mergeProps(header.cellProps || {}, getCellAttrs(header, true))
}

// ============================================
// Inline editing (header `editable`)
// ============================================
// The table never writes to the row: it emits `update:cell` and the host saves the
// value and updates the row (or does not, when the save fails).
const editing = ref(null)

function isEditing(item, key) {
  return editing.value !== null && editing.value.item === item && editing.value.key === key
}

function startEdit(item, header, index) {
  const value = getCellValue(item, header.key)
  const draft = value === null || value === undefined ? '' : String(value)
  editing.value = { item, key: header.key, index, oldValue: value, draft, initialDraft: draft }
  nextTick(() => {
    const input = wrapperRef.value?.querySelector('.b__cell-editor')
    input?.focus()
    input?.select?.()
  })
}

function commitEdit() {
  const edit = editing.value
  if (!edit) return
  editing.value = null

  // Compare what was typed with what the input opened with, so leaving an empty
  // (null) cell empty is not reported as a change to ''.
  const text = String(edit.draft ?? '')
  const isNumber = headerByKey.value.get(edit.key)?.editable === 'number'
  const changed = isNumber ? text.trim() !== edit.initialDraft.trim() : text !== edit.initialDraft
  if (changed) {
    const value = isNumber ? (text.trim() === '' ? null : Number(text)) : text
    // Not a number (e.g. "1e"): drop the edit rather than hand back NaN.
    if (!Number.isNaN(value)) {
      emit('update:cell', { item: edit.item, key: edit.key, value, oldValue: edit.oldValue, index: edit.index })
    }
  }
  refocusActiveRow()
}

function cancelEdit() {
  editing.value = null
  refocusActiveRow()
}

function refocusActiveRow() {
  if (!props.keyboardNavigation || activeRow.value < 0) return
  nextTick(() => focusRow(activeRow.value, false))
}

// ============================================
// Keyboard navigation
// ============================================
// One row is the tab stop (roving tabindex); the arrow keys move it.
const activeRow = ref(-1)

// Position of a rendered row in `displayRows` (offset when virtual scrolling).
function rowPosition(offset) {
  return isVirtualScrollEnabled.value ? virtualScrollState.value.startIndex + offset : offset
}

function rowTabindex(offset) {
  if (!props.keyboardNavigation) return undefined
  const position = rowPosition(offset)
  const tabStop = activeRow.value >= 0 && activeRow.value < displayRows.value.length ? activeRow.value : 0
  return position === tabStop ? 0 : -1
}

watch(
  () => displayRows.value.length,
  (length) => {
    if (activeRow.value >= length) activeRow.value = length - 1
  },
)

function focusRow(position, scroll = true) {
  const count = displayRows.value.length
  if (!count) return
  const target = Math.min(Math.max(position, 0), count - 1)
  activeRow.value = target

  const wrapper = wrapperRef.value
  if (scroll && isVirtualScrollEnabled.value && wrapper) {
    // The row may not be rendered yet: bring its slot into view first.
    const { startIndex, endIndex } = virtualScrollState.value
    if (target < startIndex + 1 || target >= endIndex - 1) {
      wrapper.scrollTop = Math.max(0, target * rowHeight.value - wrapper.clientHeight / 2)
      calculateVisibleRange()
    }
  }
  nextTick(() => {
    const el = wrapper?.querySelector(`tbody tr[data-b-row="${target}"]`)
    if (!el) return
    el.focus({ preventScroll: true })
    if (scroll) el.scrollIntoView({ block: 'nearest' })
  })
}

function onBodyKeydown(event) {
  if (!props.keyboardNavigation) return
  const tr = event.target.closest ? event.target.closest('tr[data-b-row]') : null
  // Keys typed into a control inside a row (the cell editor, a slotted input) stay there.
  if (!tr || event.target !== tr) return

  const position = Number(tr.getAttribute('data-b-row'))
  const row = displayRows.value[position]
  if (!row) return
  const rtl = dir.value === 'rtl'
  const page = Math.max(1, Math.floor((wrapperRef.value?.clientHeight || 400) / rowHeight.value) - 1)

  switch (event.key) {
    case 'ArrowDown':
      focusRow(position + 1)
      break
    case 'ArrowUp':
      focusRow(position - 1)
      break
    case 'PageDown':
      focusRow(position + page)
      break
    case 'PageUp':
      focusRow(position - page)
      break
    case 'Home':
      focusRow(0)
      break
    case 'End':
      focusRow(displayRows.value.length - 1)
      break
    case 'Enter':
      if (row.type === 'group') toggleGroup(row.groupKey, position)
      else emit('click:row', row.item)
      break
    case ' ':
      if (row.type === 'group') toggleGroup(row.groupKey, position)
      else if (props.showSelect) toggleRowCheck(row.item)
      else return
      break
    case 'ArrowRight':
    case 'ArrowLeft': {
      const open = (event.key === 'ArrowRight') !== rtl
      if (row.type === 'group') {
        if (open === row.collapsed) toggleGroup(row.groupKey, position)
      } else if (props.showExpand && open !== isRowExpanded(row.item)) {
        toggleExpand(row.item)
      } else return
      break
    }
    case 'F2': {
      const header = orderedHeaders.value.find((h) => h.editable)
      if (row.type !== 'item' || !header) return
      startEdit(row.item, header, row.index)
      break
    }
    default:
      return
  }
  event.preventDefault()
}

// ============================================
// Error state
// ============================================
function retry() {
  emit('click:retry')
}

// ============================================
// Virtual scroll logic (must be after displayRows)
// ============================================

// Rows to render: all of them, or the slice around the viewport when virtual scrolling
const visibleRows = computed(() => {
  if (!isVirtualScrollEnabled.value) {
    return displayRows.value
  }
  return displayRows.value.slice(virtualScrollState.value.startIndex, virtualScrollState.value.endIndex)
})

// Calculate visible range based on scroll position
function calculateVisibleRange() {
  if (!wrapperRef.value || !isVirtualScrollEnabled.value) {
    return
  }

  const wrapper = wrapperRef.value
  const scrollTop = wrapper.scrollTop
  const viewportHeight = wrapper.clientHeight
  const totalItems = displayRows.value.length
  const buffer = props.virtualScrollBuffer

  // Account for header height (same as row height for sticky header)
  const headerHeight = rowHeight.value
  const adjustedScrollTop = Math.max(0, scrollTop - headerHeight)

  // Calculate start and end indices
  const startIndex = Math.max(0, Math.floor(adjustedScrollTop / rowHeight.value) - buffer)
  const visibleCount = Math.ceil(viewportHeight / rowHeight.value)
  const endIndex = Math.min(totalItems, startIndex + visibleCount + buffer * 2)

  virtualScrollState.value = {
    startIndex,
    endIndex,
  }
}

// Handle scroll event
function handleScroll() {
  if (isVirtualScrollEnabled.value) {
    calculateVisibleRange()
  }
}

// Recalculate on mount and when items change
onMounted(() => {
  if (isVirtualScrollEnabled.value) {
    calculateVisibleRange()
  }
  observeHeaderCells()
})

onUnmounted(() => {
  headerObserver?.disconnect()
  if (rowClickTimer) clearTimeout(rowClickTimer)
  clearTimeout(copyHoverTimer)
  clearTimeout(copiedTimer)
})

// Watch for changes that require recalculation
watch(
  () => [displayRows.value.length, props.density, props.height],
  () => {
    if (isVirtualScrollEnabled.value) {
      calculateVisibleRange()
    }
  },
)

// Reset scroll position when items change significantly (e.g., search/filter)
// Also emit the current filtered/sorted items to parent
watch(
  () => processedItems.value,
  (newItems, oldItems) => {
    // Emit filtered/sorted items to parent
    emit('update:currentItems', newItems)

    // Re-derive checked rows from is_checked flag on the new items
    checkedRows.value = newItems.filter((item) => item.is_checked)
    // emit('update:checked', [...checkedRows.value])

    // An edit in progress belongs to a row that may no longer be on screen.
    if (editing.value && !newItems.includes(editing.value.item)) editing.value = null

    if (isVirtualScrollEnabled.value && wrapperRef.value) {
      // Reset to top if the data changed significantly
      if (Math.abs(newItems.length - (oldItems?.length || 0)) > 10) {
        wrapperRef.value.scrollTop = 0
      }
      calculateVisibleRange()
    }
  },
  { immediate: true },
)

defineExpose({ clearChecked, focusRow, getCellValue, resetColumnWidth })
</script>

<style lang="scss" scoped>
// Common variables
$border-radius: 0.5rem;
$cell-padding-horizontal: 8px;
$transition-duration: 0.12s;
$sticky-z-index: 10;

// Density variables
$density-default-height: 50px;
$density-comfortable-height: 42px;
$density-compact-height: 34px;

.b__table-wrapper {
  width: 100%;
  position: relative;
  overflow-y: auto;
  overflow-x: auto;
}

// Search container
.b__search-container {
  position: relative;
  padding: 12px;
}

.b__search-input {
  width: 100%;
  padding: 8px 36px 8px 36px;
  font-size: 13px;
  border-radius: 0.5rem;
  outline: none;
  transition: border-color $transition-duration ease;
  background-color: transparent;
}

.b__search-icon {
  position: absolute;
  inset-inline-start: 24px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 14px;
    height: 14px;
  }
}

.b__clear-icon {
  position: absolute;
  inset-inline-end: 24px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color $transition-duration ease;

  svg {
    width: 16px;
    height: 16px;
  }
}

.b__table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;

  th,
  td {
    padding: 0 $cell-padding-horizontal;
    text-align: start;
    height: $density-default-height;
    font-size: 13px !important;
  }

  th {
    white-space: nowrap;
  }

  th {
    font-weight: normal;

    &.b__sortable {
      cursor: pointer !important;
      user-select: none;
      transition: background-color $transition-duration ease;
    }
  }
}

// Header content and sort icons
.b__header-content {
  display: flex;
  align-items: center;
  justify-content: start;
  gap: 8px;
  white-space: nowrap;
}

.b__sort-icon {
  display: inline-flex;
  align-items: center;
  min-width: 14px;

  svg {
    width: 14px;
    height: 14px;
    transition:
      color $transition-duration ease,
      opacity $transition-duration ease;
  }

  .b__sort-icon-inactive {
    opacity: 0.7;
  }

  .b__sort-icon-active {
    opacity: 1;
    color: darkorange;
  }
}

// Fixed header styles
.b__table-wrapper.b__fixed-header .b__table thead {
  position: sticky;
  top: 0;
  z-index: $sticky-z-index;
}

// Vertical borders between columns
.b__table-wrapper.b__border-vertical {
  .b__table th {
    &:not(:first-child) {
      border-left: 1px solid;
      border-right: 1px solid;
    }
  }

  .b__table td:not(:first-child) {
    border-left: 1px solid;
    border-right: 1px solid;
  }
}

// Row hover functionality
.b__table-wrapper.b__hover-enabled .b__table tbody tr {
  transition: background-color $transition-duration ease;
}

// ============================================
// LIGHT THEME
// ============================================
.b__table-wrapper.b__theme-light {
  .b__search-container {
    border-bottom: 1px solid #ddd;
  }

  .b__search-input {
    border: 1px solid #ddd;
    color: rgba(0, 0, 0, 0.87);

    &:focus {
      border-color: #1976d2;
    }

    &::placeholder {
      color: rgba(0, 0, 0, 0.4);
    }
  }

  .b__search-icon {
    color: rgba(0, 0, 0, 0.4);
  }

  .b__clear-icon {
    color: rgba(0, 0, 0, 0.4);

    &:hover {
      color: rgba(0, 0, 0, 0.7);
    }
  }

  .b__table {
    th {
      background-color: #f5f5f5;
      color: #606060;
    }
  }

  &.b__border-horizontal .b__table {
    th,
    td {
      border-bottom: 1px solid #ddd;
    }
  }

  .b__sort-icon {
    color: rgba(0, 0, 0, 0.6);
  }

  &.b__fixed-header .b__table thead th {
    background-color: #f5f5f5;
  }

  &.b__fixed-header .b__table thead td {
    background-color: #ffffff;
  }

  &.b__border-table {
    border: 1px solid #ddd;
  }

  &.b__border-vertical {
    .b__table th:not(:first-child),
    .b__table td:not(:first-child) {
      border-left-color: #ddd;
      border-right-color: #ddd;
    }
  }

  &.b__hover-enabled .b__table tbody tr:hover {
    background-color: rgba(0, 0, 0, 0.04);
  }

  .b__expand-btn:hover {
    background-color: rgba(0, 0, 0, 0.08);
  }
}

// ============================================
// DARK THEME
// ============================================
.b__table-wrapper.b__theme-dark {
  .b__search-container {
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }

  .b__search-input {
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.87);

    &:focus {
      border-color: #90caf9;
    }

    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }

  .b__search-icon {
    color: rgba(255, 255, 255, 0.4);
  }

  .b__clear-icon {
    color: rgba(255, 255, 255, 0.4);

    &:hover {
      color: rgba(255, 255, 255, 0.7);
    }
  }

  .b__table {
    th {
      background-color: var(--b-table-header-bg);
      color: #dddddd;
    }
  }

  &.b__border-horizontal .b__table {
    th,
    td {
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    }
  }

  .b__sort-icon {
    color: rgba(255, 255, 255, 0.7);
  }

  &.b__fixed-header .b__table thead th {
    background-color: var(--b-table-header-bg);
  }

  &.b__border-table {
    border: 1px solid rgba(255, 255, 255, 0.12);
  }

  &.b__border-vertical {
    .b__table th:not(:first-child),
    .b__table td:not(:first-child) {
      border-left-color: rgba(255, 255, 255, 0.12);
      border-right-color: rgba(255, 255, 255, 0.12);
    }
  }

  &.b__hover-enabled .b__table tbody tr:hover {
    background-color: rgba(255, 255, 255, 0.08);
  }

  .b__expand-btn:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
}

// Density styles
.b__table-wrapper.b__density-default .b__table {
  th,
  td {
    height: $density-default-height;
  }
}

.b__table-wrapper.b__density-comfortable .b__table {
  th,
  td {
    height: $density-comfortable-height;
  }
}

.b__table-wrapper.b__density-compact .b__table {
  th,
  td {
    height: $density-compact-height;
  }
}

.b__no-results-text {
  text-align: center !important;
  opacity: 0.8;
  border: none !important;
}

// Loading state styles
.b__tbody-disabled {
  pointer-events: none;
  opacity: 0.6;
  user-select: none;
}
.b__thead-disabled {
  pointer-events: none;
  // opacity: 0.6;
  user-select: none;
  cursor: progress;
}

.b__loading-cell {
  padding: 0 !important;
  border: none !important;
  height: 4px !important;
}

.b__loading-container {
  width: 100%;
  height: 4px;
}

// Loading overlay (when there are existing records)
.b__loading-overlay-row {
  position: sticky;
  // top: $density-default-height;
  z-index: 5;
}

.b__table-wrapper.b__density-comfortable .b__loading-overlay-row {
  top: $density-comfortable-height;
}

.b__table-wrapper.b__density-compact .b__loading-overlay-row {
  top: $density-compact-height;
}

.b__loading-overlay-cell {
  padding: 0 !important;
  border: none !important;
  height: 0px !important;
  position: relative;
}

// Linear progress bar - Light theme
.b__table-wrapper.b__theme-light {
  .b__loading-progress-bar {
    position: absolute;
    width: 100%;
    height: 2px;
    background-color: rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }

  .b__loading-progress-indicator {
    height: 100%;
    width: 60%;
    background: linear-gradient(90deg, transparent 0%, #000000 40%, transparent 100%);
    animation: b__progress-slide 1.5s ease-in-out infinite;
  }
}

// Linear progress bar - Dark theme
.b__table-wrapper.b__theme-dark {
  .b__loading-progress-bar {
    position: absolute;
    width: 100%;
    height: 2px;
    background-color: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }

  .b__loading-progress-indicator {
    height: 100%;
    width: 60%;
    background: linear-gradient(90deg, transparent 0%, #ffffff 30%, transparent 100%);
    animation: b__progress-slide 1.5s ease-in-out infinite;
  }
}

@keyframes b__progress-slide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(400%);
  }
}

// Virtual scroll styles
.b__virtual-spacer {
  td {
    padding: 0 !important;
    border: none !important;
  }
}

// Virtual scroll enabled wrapper - ensure smooth scrolling
.b__table-wrapper.b__virtual-scroll-enabled {
  will-change: scroll-position;
}

// Expand column styles
.b__expand-th,
.b__expand-td {
  width: 25px;
  min-width: 25px;
  padding: 0 4px !important;
}

.b__expand-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  border-radius: 50%;
  color: inherit;
  opacity: 0.6;
  transition:
    transform $transition-duration ease,
    opacity $transition-duration ease,
    background-color $transition-duration ease;

  &:hover {
    opacity: 1;
  }

  &--expanded {
    transform: rotate(90deg);
    opacity: 1;
  }
}

// RTL: the collapsed chevron points to the inline start (left), and turns down when expanded
.b__table-wrapper[dir='rtl'] .b__expand-btn {
  svg {
    transform: scaleX(-1);
  }

  &--expanded {
    transform: rotate(-90deg);
  }
}

.b__table-wrapper[dir='rtl'] .b__loading-progress-indicator {
  animation-name: b__progress-slide-rtl !important;
}

@keyframes b__progress-slide-rtl {
  0% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(-400%);
  }
}

.b__expanded-row-cell {
  padding: 0 !important;
  border-top: none !important;
}

// Select column styles
.b__select-th,
.b__select-td {
  width: auto;
  text-align: center;
}
</style>
<style lang="scss">
// ============================================
// Non-scoped styles for slotted content
// These styles will apply even when using custom header slots
// ============================================

.b__table-wrapper {
  .b__table {
    thead {
      th {
        font-weight: normal;
        padding: 0 8px;
        text-align: start;
        height: 52px;
        font-size: 13px !important;

        &.b__sortable {
          cursor: pointer !important;
          user-select: none;
          transition: background-color 0.12s ease;
        }
      }

      .b__header-content {
        display: flex;
        align-items: center;
        justify-content: start;
        gap: 8px;
        white-space: nowrap;
      }

      .b__sort-icon {
        display: inline-flex;
        align-items: center;
        min-width: 14px;

        svg {
          width: 14px;
          height: 14px;
          transition:
            color 0.12s ease,
            opacity 0.12s ease;
        }

        .b__sort-icon-inactive {
          opacity: 0.7;
        }

        .b__sort-icon-active {
          opacity: 1;
          color: darkorange;
        }
      }
    }
  }

  // Density variations
  &.b__density-comfortable .b__table thead th {
    height: 44px;
  }

  &.b__density-compact .b__table thead th {
    height: 36px;
  }

  // Fixed header
  &.b__fixed-header .b__table thead {
    position: sticky;
    top: 0;
    z-index: 10;
  }

  // Vertical borders between columns (header)
  &.b__border-vertical .b__table thead th {
    &:not(:first-child) {
      border-left: 1px solid;
      border-right: 1px solid;
    }
  }
}

// ============================================
// LIGHT THEME (non-scoped)
// ============================================
.b__table-wrapper.b__theme-light {
  --b-dropdown-bg: rgb(255, 255, 255);
  --b-dropdown-border: rgba(0, 0, 0, 0.07);
  --b-dropdown-text: inherit;
  --b-dropdown-hover: rgba(0, 0, 0, 0.05);
  --b-input-color: rgb(51, 51, 51);
  --b-input-placeholder: rgba(0, 0, 0, 0.35);
  --b-color-blue: rgb(0, 122, 255);
  --b-active-filter-bg-color: #ffd32b66;
  --b-table-header-bg: rgba(245, 245, 245, 1);
}

.b__table-wrapper.b__theme-light .b__table thead {
  th {
    background-color: #f5f5f5;
    color: #606060;
  }

  .b__sort-icon {
    color: rgba(0, 0, 0, 0.6);
  }
}

.b__table-wrapper.b__theme-light.b__border-horizontal .b__table thead {
  th {
    border-bottom: 1px solid #ddd;
  }
  td {
    border-bottom: 1px solid #ddd;
  }
}

.b__table-wrapper.b__theme-light.b__fixed-header .b__table thead th {
  background-color: #f5f5f5;
}
.b__table-wrapper.b__theme-light.b__fixed-header .b__table thead td {
  background-color: #ffffff;
}

.b__table-wrapper.b__theme-light.b__border-vertical .b__table thead th:not(:first-child) {
  border-left-color: #ddd;
  border-right-color: #ddd;
}

// ============================================
// DARK THEME (non-scoped)
// ============================================
.b__table-wrapper.b__theme-dark {
  --b-dropdown-bg: rgba(42, 42, 42, 1);
  --b-dropdown-border: rgba(255, 255, 255, 0.07);
  --b-dropdown-text: rgba(235, 235, 235, 0.9);
  --b-dropdown-hover: rgba(255, 255, 255, 0.08);
  --b-input-color: rgba(221, 221, 221, 1);
  --b-input-placeholder: rgba(255, 255, 255, 0.35);
  --b-color-blue: rgba(0, 122, 255);
  --b-active-filter-bg-color: #ffbe2e4f;
  --b-table-header-bg: rgba(45, 45, 45, 1);
}

.b__table-wrapper.b__theme-dark .b__table thead {
  th {
    background-color: var(--b-table-header-bg);
    color: #dddddd;
  }
  td {
    background-color: rgba(24, 24, 24, 1);
    color: #dddddd;
  }

  .b__sort-icon {
    color: rgba(255, 255, 255, 0.7);
  }
}

.b__table-wrapper.b__theme-dark.b__border-horizontal .b__table thead {
  th {
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }
  td {
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }
}

.b__table-wrapper.b__theme-dark.b__fixed-header .b__table thead th {
  background-color: var(--b-table-header-bg);
}

.b__table-wrapper.b__theme-dark.b__border-vertical .b__table thead th:not(:first-child) {
  border-left-color: rgba(255, 255, 255, 0.12);
  border-right-color: rgba(255, 255, 255, 0.12);
}

.b__sticky-table-footer {
  position: sticky;
  bottom: 0;
  font-size: 13px;
  background-color: var(--b-table-header-bg);

  td {
    padding: 0 8px;
    height: 50px;
  }
}

.b__table-wrapper.b__density-comfortable .b__sticky-table-footer td {
  height: 42px;
}

.b__table-wrapper.b__density-compact .b__sticky-table-footer td {
  height: 34px;
}

// ============================================
// Checkbox styles (non-scoped — applies to slotted content too)
// ============================================
.b__select-th,
.b__select-td {
  width: auto;
  text-align: center;
}

.b__select-checkbox {
  cursor: pointer;
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  appearance: none;
  -webkit-appearance: none;
  border-radius: 4px;
  border: 1px solid;
  background-color: transparent;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 11px 11px;
  transition:
    background-color 0.12s ease,
    border-color 0.12s ease;
}

.b__table-wrapper.b__theme-light .b__select-checkbox {
  border-color: rgba(0, 0, 0, 0.35);

  &:hover:not(:checked):not(:indeterminate) {
    border-color: rgba(0, 0, 0, 0.6);
  }

  &:checked,
  &:indeterminate {
    background-color: #333333;
    border-color: #333333;
  }

  &:checked {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath stroke='%23ffffff' stroke-width='2.0' stroke-linecap='round' stroke-linejoin='round' fill='none' d='M3 8l3.5 3.5 6.5-6.5'/%3E%3C/svg%3E");
  }

  &:indeterminate {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath stroke='%23ffffff' stroke-width='2.0' stroke-linecap='round' fill='none' d='M4 8h8'/%3E%3C/svg%3E");
  }
}

.b__table-wrapper.b__theme-dark .b__select-checkbox {
  border-color: rgba(255, 255, 255, 0.35);

  &:hover:not(:checked):not(:indeterminate) {
    border-color: rgba(255, 255, 255, 0.6);
  }

  &:checked,
  &:indeterminate {
    background-color: #eeeeee;
    border-color: #eeeeee;
  }

  &:checked {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath stroke='%23212121' stroke-width='2.0' stroke-linecap='round' stroke-linejoin='round' fill='none' d='M3 8l3.5 3.5 6.5-6.5'/%3E%3C/svg%3E");
  }

  &:indeterminate {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath stroke='%23212121' stroke-width='2.0' stroke-linecap='round' fill='none' d='M4 8h8'/%3E%3C/svg%3E");
  }
}

// ============================================
// Pinned columns, resizing, keyboard focus, grouping, editing, states
// (non-scoped: BDatatable renders its own header / filter / footer cells)
// ============================================
.b__table-wrapper.b__theme-light {
  --b-table-body-bg: #ffffff;
  --b-row-hover-bg: rgba(0, 0, 0, 0.04);
  --b-row-selected-bg: rgba(0, 0, 0, 0.07);
  --b-group-row-bg: #fafafa;
  --b-pin-border: rgba(0, 0, 0, 0.12);
  --b-error-color: #d32f2f;
  --b-focus-ring: #000000;
}

.b__table-wrapper.b__theme-dark {
  --b-table-body-bg: rgba(24, 24, 24, 1);
  --b-row-hover-bg: rgba(255, 255, 255, 0.08);
  --b-row-selected-bg: rgba(255, 255, 255, 0.12);
  --b-group-row-bg: rgba(255, 255, 255, 0.04);
  --b-pin-border: rgba(255, 255, 255, 0.12);
  --b-error-color: #ef9a9a;
  --b-focus-ring: #ffffff;
}

.b__table-wrapper .b__table thead th {
  position: relative;
}

.b__table-wrapper .b__table .b__pinned {
  position: sticky;
  z-index: 2;
}

// Pinned body cells are see-through: the columns scrolling under them show blurred
// (the same look as the frosted actions column of the mery-accounting tables).
.b__table-wrapper .b__table tbody .b__pinned {
  background-color: transparent;
  -webkit-backdrop-filter: blur(5px);
  backdrop-filter: blur(5px);
}

.b__table-wrapper .b__table thead .b__pinned {
  z-index: 4;
}

.b__table-wrapper .b__table tfoot .b__pinned {
  z-index: 3;
  background-color: var(--b-table-header-bg);
}

// A thin border on the inner edge of the outermost pinned cell shows where the
// scrolling columns slide under it.
.b__table-wrapper .b__table .b__pinned--start.b__pinned--edge {
  border-inline-end: 1px solid var(--b-pin-border);
}

.b__table-wrapper .b__table .b__pinned--end.b__pinned--edge {
  border-inline-start: 1px solid var(--b-pin-border);
}

// Resized columns cut their content short instead of growing back.
.b__table-wrapper .b__table td.b__col-sized {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.b__table-wrapper .b__table th.b__col-sized .b__header-content {
  overflow: hidden;
}

.b__table-wrapper .b__resize-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  inset-inline-end: 0;
  width: 7px;
  cursor: col-resize;
  touch-action: none;
  z-index: 1;

  &::after {
    content: '';
    position: absolute;
    top: 25%;
    bottom: 25%;
    inset-inline-end: 3px;
    width: 1px;
    background-color: currentColor;
    opacity: 0;
    transition: opacity 0.12s ease;
  }
}

.b__table-wrapper .b__table th:hover > .b__resize-handle::after,
.b__table-wrapper .b__resize-handle:active::after {
  opacity: 0.4;
}

.b__table-wrapper.b__resizing,
.b__table-wrapper.b__resizing * {
  cursor: col-resize !important;
  user-select: none;
}

// Multi-sort priority next to the sort arrow
.b__table-wrapper .b__sort-index {
  margin-inline-start: 2px;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  color: darkorange;
}

// Keyboard focus: a ring drawn on the cells, since outlines on <tr> are unreliable.
.b__table-wrapper .b__table tbody tr[data-b-row] {
  outline: none;
}

// Checked rows (`showSelect`) keep a highlight. It is a background image so it sits on
// top of the row's own background, and the hover color still shows through under it.
.b__table-wrapper .b__table tbody tr.b__row--selected {
  background-image: linear-gradient(var(--b-row-selected-bg), var(--b-row-selected-bg));
}

.b__table-wrapper .b__table tbody tr[data-b-row]:focus-visible > td {
  box-shadow:
    inset 0 2px 0 var(--b-focus-ring),
    inset 0 -2px 0 var(--b-focus-ring);
}

.b__table-wrapper .b__table thead th[tabindex]:focus-visible {
  outline: 2px solid var(--b-focus-ring);
  outline-offset: -2px;
}

// Group rows (groupBy)
.b__table-wrapper .b__table .b__group-row {
  cursor: pointer;
  user-select: none;

  > td {
    background-color: var(--b-group-row-bg);
    font-weight: 600;
  }
}

.b__table-wrapper .b__group-label {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.b__table-wrapper .b__group-title {
  font-weight: 400;
  opacity: 0.7;
}

.b__table-wrapper .b__group-chevron {
  display: inline-flex;
  transition: transform 0.12s ease;

  &--open {
    transform: rotate(90deg);
  }
}

.b__table-wrapper[dir='rtl'] .b__group-chevron {
  svg {
    transform: scaleX(-1);
  }

  &--open {
    transform: rotate(-90deg);
  }
}

.b__table-wrapper .b__group-count {
  padding: 1px 7px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
  background-color: rgba(127, 127, 127, 0.16);
}

// Copy button shown on a hovered cell (`copyOnCellClick`). Body cells become the
// containing block for it; pinned cells already are one (sticky).
.b__table-wrapper .b__table tbody td[data-b-col]:not(.b__pinned) {
  position: relative;
}

.b__table-wrapper .b__cell-copy {
  position: absolute;
  top: 50%;
  inset-inline-end: 4px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  color: inherit;
  background-color: var(--b-table-body-bg);
  border: 1px solid var(--b-pin-border);
  border-radius: 6px;
  cursor: pointer;
  transform: translateY(-50%);

  &:hover {
    background-image: linear-gradient(var(--b-row-hover-bg), var(--b-row-hover-bg));
  }

  &--done {
    color: #2e7d32;
  }
}

.b__table-wrapper.b__theme-dark .b__cell-copy--done {
  color: #81c784;
}

// Overflow tooltip, teleported to <body>, so it carries its own theme colors.
.b__cell-tooltip {
  position: fixed;
  z-index: 10000;
  max-width: min(420px, calc(100vw - 16px));
  max-height: 50vh;
  overflow: auto;
  padding: 6px 10px;
  font-size: 13px;
  line-height: 1.45;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  border-radius: 8px;
  pointer-events: none;
  animation: b__cell-tooltip-in 0.12s ease-out;

  &--light {
    color: rgba(0, 0, 0, 0.87);
    background-color: #ffffff;
    border: 1px solid rgba(0, 0, 0, 0.12);
    box-shadow:
      0 4px 14px rgba(0, 0, 0, 0.12),
      0 1px 3px rgba(0, 0, 0, 0.08);
  }

  &--dark {
    color: rgba(255, 255, 255, 0.92);
    background-color: #2c2c2c;
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
  }
}

@keyframes b__cell-tooltip-in {
  from {
    opacity: 0;
    transform: translateY(2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

// Editable cells open their editor on a click.
.b__table-wrapper .b__table tbody .b__cell--editable {
  cursor: text;
}

// Inline editor
.b__table-wrapper .b__cell-editor {
  width: 100%;
  min-width: 60px;
  height: 28px;
  padding: 0 6px;
  font: inherit;
  font-size: 13px;
  color: inherit;
  background-color: var(--b-table-body-bg);
  border: 1px solid var(--b-focus-ring);
  border-radius: 6px;
  outline: none;
  box-sizing: border-box;
}

// Error / empty states
.b__table-wrapper .b__table .b__state-cell {
  height: auto !important;
  padding: 28px 8px !important;
  text-align: center !important;
  border: none !important;
}

.b__table-wrapper .b__state {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  &--error {
    color: var(--b-error-color);
  }
}

.b__table-wrapper .b__state-btn {
  padding: 4px 14px;
  font-size: 12px;
  color: inherit;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 16px;
  cursor: pointer;
  opacity: 0.9;

  &:hover {
    opacity: 1;
  }
}
</style>
