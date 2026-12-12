<template>
  <div class="b--main-container">
    <div class="demo-bar">
      <div style="font-size: 28px">Local data demo</div>
      <button
        type="button"
        class="theme-btn"
        @click="toggleTheme"
      >
        Dark/Light
      </button>
      <select
        v-model="locale"
        class="theme-btn"
      >
        <option value="en">English</option>
        <option value="ckb">کوردی</option>
        <option value="ar">العربية</option>
      </select>
      <label>
        Group by
        <select
          v-model="groupBy"
          class="theme-btn"
        >
          <option :value="null">none</option>
          <option value="branch.name">Branch</option>
          <option value="status">Status</option>
        </select>
      </label>
      <label>
        <input
          v-model="failing"
          type="checkbox"
        />
        Simulate load error
      </label>
      <label>
        <input
          v-model="empty"
          type="checkbox"
        />
        No rows
      </label>
    </div>

    <BDatatable
      :headers="headers"
      :api-data="apiData"
      :body-slots="['total', 'actions']"
      copy-on-cell-click
      :theme="theme"
      :locale="locale"
      :group-by="groupBy"
      :error="failing ? true : null"
      height="560px"
      fixed-header
      hover
      show-select
      local-filter
      local-sort
      multi-sort
      resizable-columns
      local-export
      show-views-btn
      sync-filters-with-url
      store-table-header-in-local-storage
      table-header-local-storage-name="local-demo"
      title="sales"
      :border="{ table: true, tableBorderRadius: '0.5rem' }"
      @update:cell="handleCellEdit"
      @click:retry="failing = false"
    >
      <template #total="{ item }">
        <span>{{ Number((item as Sale).total).toLocaleString('en-us') }}</span>
      </template>
      <template #actions>
        <div class="action-btn-container">
          <button type="button">Edit</button>
        </div>
      </template>
      <template #bulk-actions="{ count, exportCsv, clear }">
        <button
          type="button"
          class="bulk-btn"
          @click="exportCsv()"
        >
          Export {{ count }} rows
        </button>
        <button
          type="button"
          class="bulk-btn"
          @click="markPaid(clear)"
        >
          Mark as paid
        </button>
      </template>
    </BDatatable>

    <pre class="demo-log">{{ log.join('\n') }}</pre>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import BDatatable from '../components/BDatatable.vue'
import type { BTableCellEdit, TableHeader, Theme } from '../types'

interface Sale {
  id: number
  invoice_no: string
  branch: { name: string }
  status: string
  quantity: number
  total: number
  input_date: string
  is_checked?: boolean
}

const theme = ref<Theme>(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
// The page background follows `data-theme` (src/assets/style.scss), like App.vue.
document.documentElement.setAttribute('data-theme', theme.value)
function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme.value)
}
const locale = ref<'en' | 'ckb' | 'ar'>('en')
const groupBy = ref<string | null>(null)
const failing = ref(false)
const empty = ref(false)
const log = ref<string[]>([])

const branches = ['Main', 'Erbil', 'Sulaymaniyah', 'Duhok']
const statuses = ['Paid', 'Unpaid', 'Partial Paid']

// Deterministic rows so the same filters always give the same result.
const rows = ref<Sale[]>(
  Array.from({ length: 400 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 0, 1 + (i % 120)))
    return {
      id: i + 1,
      invoice_no: `INV-${String(1000 + ((i * 37) % 900)).padStart(4, '0')}`,
      branch: { name: branches[i % branches.length] },
      status: statuses[(i * 7) % statuses.length],
      quantity: (i * 13) % 50,
      total: ((i * 7919) % 100000) + 0.5 * (i % 2),
      input_date: day.toISOString().slice(0, 10),
    }
  }),
)

const apiData = computed(() => ({
  results: empty.value ? [] : rows.value,
  count: empty.value ? 0 : rows.value.length,
  next: null,
  previous: null,
}))

const headers = ref<TableHeader[]>([
  { title: 'ID', key: 'id', column: 'id', sortable: true, filterType: 'id', fixed: 'start' },
  {
    title: 'Invoice No.',
    key: 'invoice_no',
    column: 'invoice_no',
    sortable: true,
    filterType: 'text',
    fixed: 'start',
    editable: true,
  },
  { title: 'Branch', key: 'branch.name', column: 'branch', sortable: true, filterType: 'list' },
  { title: 'Status', key: 'status', column: 'status', sortable: true, filterType: 'list', groupTotal: 'count' },
  {
    title: 'Quantity',
    key: 'quantity',
    column: 'quantity',
    sortable: true,
    filterType: 'number',
    editable: 'number',
    groupTotal: 'sum',
  },
  {
    title: 'Total',
    key: 'total',
    column: 'total',
    sortable: true,
    filterType: 'number',
    align: 'end',
    groupTotal: 'sum',
  },
  { title: 'Date', key: 'input_date', column: 'input_date', sortable: true, filterType: 'date' },
  { title: '', key: 'actions', sortable: false, fixed: 'end', exportable: false },
])

// The table never writes to the row: save it (here, in memory), then update the row.
function handleCellEdit(edit: BTableCellEdit) {
  log.value.unshift(`update:cell ${edit.key}: ${JSON.stringify(edit.oldValue)} -> ${JSON.stringify(edit.value)}`)
  ;(edit.item as Record<string, unknown>)[edit.key] = edit.value
}

function markPaid(clear: () => void) {
  const checked = rows.value.filter((row) => row.is_checked)
  checked.forEach((row) => (row.status = 'Paid'))
  log.value.unshift(`marked ${checked.length} rows as paid`)
  clear()
}
</script>

<style lang="scss">
.demo-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 13px;
}

.bulk-btn {
  height: 26px;
  padding: 0 12px;
  font-size: 12px;
  color: inherit;
  background: rgba(255, 255, 255, 0.6);
  border: 1px solid currentColor;
  border-radius: 13px;
  cursor: pointer;
}

.demo-log {
  max-height: 160px;
  overflow: auto;
  font-size: 12px;
  opacity: 0.8;
}
</style>
