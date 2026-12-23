<template>
  <div class="b--main-container">
    <div style="margin-bottom: 0rem; display: flex; align-items: center; gap: 12px">
      <div style="font-size: 28px">Sales</div>
      <button
        type="button"
        class="theme-btn"
        @click="changeTheme()"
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
    </div>

    <BDatatable
      ref="tableRef"
      :loading="loading"
      :page="queryParams.page"
      :per-page="queryParams.page_size"
      :page-count="pageCount"
      :api-data="apiData"
      :headers="headers"
      :body-slots="bodySlots"
      fixed-header
      :border="{
        table: true,
        tableBorderRadius: '0.5rem',
      }"
      height="600px"
      hover
      show-totals
      show-expand
      :theme="theme"
      :locale="locale"
      density="compact"
      :use-virtual-scroll="true"
      store-table-header-in-local-storage
      store-filters-in-local-storage
      table-header-local-storage-name="my-stock-header"
      show-select
      multi-sort
      resizable-columns
      show-views-btn
      @click:export-to-excel="handleExportToExcel()"
      @click:reset="handleReset()"
      @click:search="handleSearch()"
      @click:print="handlePrint()"
      @click:row="handleRowClick"
      @db-click:row="handleRowDblClick"
      copy-on-cell-click
      @update:text-filter="handleUpdateTextFilter"
      @update:number-filter="handleUpdateNumberFilter"
      @update:list-filter="handleUpdateListFilter"
      @update:date-filter="handleUpdateDateFilter"
      @update:id-filter="handleUpdateIdFilter"
      @update:sort="handleUpdateSort"
      @update:prev-page="handleUpdatePrevPage"
      @update:next-page="handleUpdateNextPage"
      @update:per-page="handleUpdatePerPage"
      @update:checked="handleUpdateChecked"
      @filters:restored="handleFiltersRestored"
      @update:filters="handleFiltersChange"
    >
      <template #id="{ item }">
        <span>{{ item.id }}</span>
        <span
          v-if="item.is_audited"
          title="Audited"
          style="color: #fb8c00; margin-inline-start: 4px"
        >
          &#128274;
        </span>
      </template>

      <template #[`inventory.name`]="{ item }">
        <div style="white-space: nowrap">{{ item.inventory.name }}</div>
      </template>
      <template #[`partner.name`]="{ item }">
        <div style="white-space: nowrap">{{ item.partner.name }}</div>
      </template>
      <template #note="{ item }">
        <div style="white-space: nowrap">{{ item.note }}</div>
      </template>
      <template #invoice_no="{ item }">
        <span style="color: #2196f3">{{ item.invoice_no }}</span>
      </template>

      <template #is_cash="{ item }">
        <span
          v-if="item.is_cash"
          style="color: #2196f3"
        >
          Cash
        </span>
        <span
          v-else
          style="color: #ff5252"
        >
          Debit
        </span>
      </template>

      <template #total_price="{ item }">
        <span>{{ Number(item.total_price).toLocaleString('en-us') }}</span>
      </template>
      <template #net_price="{ item }">
        <span>{{ Number(item.net_price).toLocaleString('en-us') }}</span>
      </template>
      <template #discount="{ item }">
        <span v-if="item.discount">%{{ item.discount }}</span>
      </template>
      <template #minus="{ item }">
        <span>{{ Number(item.minus).toLocaleString('en-us') }}</span>
      </template>

      <template #invoice_status="{ item }">
        <span :style="{ color: invoiceStatusColors[item.invoice_status] }">{{ item.invoice_status }}</span>
      </template>
      <template #status="{ item }">
        <span :style="{ color: saleStatusColors[item.status] ?? '#9e9e9e' }">{{ capitalize(item.status) }}</span>
      </template>

      <template #input_date="{ item }">
        <div>{{ formatDate(item.input_date) }}</div>
      </template>
      <template #created_at="{ item }">
        <div style="white-space: nowrap">{{ formatDateTime(item.created_at) }}</div>
      </template>

      <template #actions="{ item }">
        <div class="action-btn-container">
          <button @click="handleEdit(item)">Edit</button>
          <button @click="handleDelete(item)">Delete</button>
        </div>
      </template>

      <!-- Expanded row -->
      <template #expanded-row="{ item }">
        <ul>
          <li>{{ item.id }}</li>
        </ul>
      </template>
    </BDatatable>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BDatatable from './components/BDatatable.vue'
import { seedBranches, seedCustomers, seedInventories, seedUsers } from './demo/merySeed'
import type {
  BTableRestoredFilters,
  TableHeader,
  TableResult,
  BTableSort,
  BTablePerPage,
  BTableTextFilter,
  BTableNumberFilter,
  BTableListFilter,
  BTableDateFilter,
  BTableIdFilter,
  BTableFiltersChange,
  Theme,
} from './types'

// lookup lists of the mery_seed tenant, so the list filters send ids the backend knows
const branchList = ref(seedBranches)
const invList = ref(seedInventories)
const cashDebitList = ref([
  { title: 'Cash', value: true },
  { title: 'Debit', value: false },
])
const customerList = ref(seedCustomers)

const invoiceStatusColors: Record<string, string> = { Paid: '#4caf50', Unpaid: '#ff5252', 'Partial Paid': '#fb8c00' }
const saleStatusColors: Record<string, string> = { completed: '#4caf50', pending: '#fb8c00' }
function capitalize(value?: string | null) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : ''
}

const headers = ref<TableHeader[]>([
  {
    title: 'ID',
    key: 'id',
    column: 'id',
    sortable: true,
    filterType: 'id',
    fixed: 'start',
    headerProps: { style: 'width: 55px' },
  },
  {
    title: 'Branch',
    key: 'branch.name',
    column: 'branch',
    sortable: true,
    filterType: 'list',
    list: branchList.value,
  },
  {
    title: 'Inventory',
    key: 'inventory.name',
    column: 'inventory',
    sortable: true,
    filterType: 'list',
    list: invList.value,
  },
  {
    title: 'Customer',
    key: 'partner.name',
    column: 'partner',
    sortable: true,
    filterType: 'list',
    list: customerList.value,
  },
  { title: 'Invoice No.', key: 'invoice_no', column: 'invoice_no', sortable: true, filterType: 'text' },
  {
    title: 'Cash/Debit',
    key: 'is_cash',
    column: 'is_cash',
    sortable: true,
    filterType: 'list',
    list: cashDebitList.value,
    itemTitle: 'title',
    itemValue: 'value',
  },
  {
    title: 'Currency',
    key: 'currency.code',
    column: 'currency',
    sortable: true,
    filterType: 'list',
    list: [
      { id: 1, code: 'IQD', name: 'IQD' },
      { id: 2, code: 'USD', name: 'USD' },
    ],
  },
  {
    title: 'Note',
    key: 'note',
    hidden: true,
    sortable: true,
    column: 'note',
    filterType: 'text',
    editable: true,
    resizable: true,
  },
  {
    title: 'Total Price',
    key: 'total_price',
    sortable: true,
    column: 'total_price',
    filterType: 'number',
    editable: true,
  },
  { title: 'Discount', key: 'discount', sortable: true, column: 'discount', filterType: 'number' },
  { title: 'Minus', key: 'minus', sortable: true, column: 'minus', filterType: 'number' },
  { title: 'Net Price', key: 'net_price', sortable: true, column: 'net_price', filterType: 'number' },
  {
    title: 'Status',
    key: 'invoice_status',
    column: 'invoice_status',
    filterType: 'list',
    list: [
      { title: 'Unpaid', value: 'Unpaid', color: 'error' },
      { title: 'Paid', value: 'Paid', color: 'success' },
      { title: 'Partial Paid', value: 'Partial Paid', color: 'warning' },
    ],
    itemTitle: 'title',
    itemValue: 'value',
    sortable: false,
  },
  {
    title: 'Sale Status',
    key: 'status',
    column: 'status',
    filterType: 'list',
    list: [
      { title: 'Draft', value: 'draft' },
      { title: 'Pending', value: 'pending' },
      { title: 'Completed', value: 'completed' },
    ],
    itemTitle: 'title',
    itemValue: 'value',
    sortable: false,
  },
  {
    title: 'User',
    key: 'user.username',
    sortable: false,
    column: 'user',
    filterType: 'list',
    list: seedUsers,
    itemTitle: 'username',
  },
  { title: 'Date', key: 'input_date', sortable: true, column: 'input_date', filterType: 'date' },
  { title: 'Created At', key: 'created_at', sortable: true, column: 'created_at' },
  {
    title: '',
    key: 'actions',
    sortable: false,
    align: 'center',
    fixed: 'end',
    exportable: false,
    cellProps: { class: 'table-action-column border-s-sm' },
    // headerProps: { class: 'table-action-column border-s-sm' },
  },
])
const bodySlots: Array<string> = [
  'id',
  'inventory.name',
  'partner.name',
  'invoice_no',
  'is_cash',
  'total_price',
  'net_price',
  'net_price_fc',
  'total_quantity',
  'total_bonus',
  'invoice_status',
  'status',
  'discount',
  'minus',
  'note',
  'input_date',
  'created_at',
  'actions',
]

const tableRef = ref<InstanceType<typeof BDatatable>>()
const baseUrl = ref<string>('http://127.0.0.1:8000')

onMounted(() => {
  getData()
})

const loading = ref(false)
const apiData = ref<TableResult>({ results: [], count: 0, footer: {}, next: null, previous: null })

interface QueryParams {
  sortBy?: string
  sortDir?: string
  search: string | null
  ordering?: string
  page: number
  perPage?: number
  page_size?: number
  text?: Array<BTableTextFilter>
  number?: Array<BTableNumberFilter>
  /**
   * [key: string]: unknown is an index signature
   * it tells TypeScript "this object may also have any additional string keys with unknown values".
   * This covers your dynamic list filter properties like inventory, supplier, etc.
   * unknown is used instead of any because it's safer
   * it still requires you to narrow the type before using the value, while any disables all type checking.
   */
  [key: string]: unknown
}
const queryParams = ref<QueryParams>({
  ordering: '-id',
  search: '',
  page: 1,
  page_size: 25,
  input_date_after: '2025-06-01',
  input_date_before: '2026-06-01',
})

const pageCount = computed(() => {
  return Math.ceil(apiData.value.count / (queryParams.value.page_size ?? 25))
})

function buildSearchParams(params: QueryParams) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, String(item)))
    } else {
      searchParams.append(key, String(value))
    }
  })
  return searchParams
}

async function getData() {
  loading.value = true
  const token = import.meta.env.VITE_BEARER_TOKEN
  try {
    const params = buildSearchParams(queryParams.value)
    const response = await fetch(`${baseUrl.value}/api/sale/?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
    const data = await response.json()
    apiData.value = data
    // apiData.value.data = apiData.value.data.map((el) => {
    //   return {
    //     ...el,
    //     is_checked: true,
    //   }
    // })
  } finally {
    loading.value = false
  }
}

const locale = ref<'en' | 'ckb' | 'ar'>('en')

// change theme
const theme = ref<Theme>(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
document.documentElement.setAttribute('data-theme', theme.value)
function changeTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme.value)
}

function handleExportToExcel() {
  alert('Excel export done')
}

function handleReset() {
  console.log('handleReset')
}

function handleSearch() {
  getData()
}

function handlePrint() {
  console.log('handlePrint')
}

function handleRowClick(data: object) {
  console.log(data)
}
function handleRowDblClick(data: object) {
  console.log(data)
}

function formatDateTime(dateTimeString: string) {
  const date = new Date(dateTimeString)

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')

  const ampm = hours >= 12 ? 'pm' : 'am'
  hours = hours % 12 || 12

  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`
}

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split('-')
  return `${day}/${month}/${year}`
}

// The restore payload goes through the same handlers as the live events, minus the
// refetch: the table emits it before this component's onMounted, so the first request
// already carries the stored filters.
function handleFiltersRestored(obj: BTableRestoredFilters) {
  obj.text.forEach(applyTextFilter)
  obj.number.forEach(applyNumberFilter)
  obj.list.forEach(applyListFilter)
  obj.date.forEach(applyDateFilter)
  obj.id.forEach(applyIdFilter)
  if (obj.sort) applySort(obj.sort)
}

function applyTextFilter(obj: BTableTextFilter) {
  // check if incoming object exist
  for (let param in queryParams.value) {
    const lastIndex = param.lastIndexOf('__')

    if (lastIndex > -1) {
      param = param.substring(0, lastIndex)
    }

    if (obj.columnQuery.includes(param)) {
      delete queryParams.value[param]
      delete queryParams.value[param + '__istartswith']
      delete queryParams.value[param + '__iendswith']
      delete queryParams.value[param + '__icontains']
      delete queryParams.value[param + '__iexact']
      delete queryParams.value[param + '__not']
      delete queryParams.value[param + '__not__icontains']
    }
  }

  if (obj.value !== null) {
    queryParams.value[obj.columnQuery] = obj.value
  }
}

function applyNumberFilter(obj: BTableNumberFilter) {
  // check if incoming object exist
  for (let param in queryParams.value) {
    const lastIndex = param.lastIndexOf('__')

    if (lastIndex > -1) {
      param = param.substring(0, lastIndex)
    }

    if (obj.columnQuery.includes(param)) {
      delete queryParams.value[param]
      delete queryParams.value[param + '__lt']
      delete queryParams.value[param + '__lte']
      delete queryParams.value[param + '__gt']
      delete queryParams.value[param + '__gte']
      delete queryParams.value[param + '__not']
    }
  }

  if (obj.value !== null) {
    queryParams.value[obj.columnQuery] = obj.value
  }
}

function applyListFilter(obj: BTableListFilter) {
  // remove existing filter on incoming column
  for (const param in queryParams.value) {
    if (obj.column.includes(param)) {
      delete queryParams.value[param]
    }
  }

  if (obj.values.length) {
    queryParams.value[obj.column] = obj.values.join(',')
  }
}

function applyDateFilter(obj: BTableDateFilter) {
  delete queryParams.value[obj.afterQuery]
  delete queryParams.value[obj.beforeQuery]

  if (obj.after && obj.before) {
    queryParams.value[obj.afterQuery] = obj.after
    queryParams.value[obj.beforeQuery] = obj.before
  }
}

function applyIdFilter(obj: BTableIdFilter) {
  delete queryParams.value[obj.columnQuery]
  if (obj.value) queryParams.value[obj.columnQuery] = obj.value
}

// `ordering` covers every sorted column (shift+click adds one with `multi-sort`).
function applySort(obj: BTableSort) {
  queryParams.value.ordering = obj?.ordering || '-id'
}

// Several filters changed at once ("clear filters", a saved view): drop every
// filter param, apply the new state like a restore, and fetch once.
function handleFiltersChange(obj: BTableFiltersChange) {
  for (const param of Object.keys(queryParams.value)) {
    if (!['ordering', 'search', 'page', 'page_size'].includes(param)) delete queryParams.value[param]
  }
  handleFiltersRestored(obj)
  if (!obj.sort) queryParams.value.ordering = '-id'
  queryParams.value.page = 1
  getData()
}

function handleUpdateTextFilter(obj: BTableTextFilter) {
  applyTextFilter(obj)
  queryParams.value.page = 1
  getData()
}

function handleUpdateNumberFilter(obj: BTableNumberFilter) {
  applyNumberFilter(obj)
  queryParams.value.page = 1
  getData()
}

function handleUpdateListFilter(obj: BTableListFilter) {
  applyListFilter(obj)
  queryParams.value.page = 1
  getData()
}

function handleUpdateDateFilter(obj: BTableDateFilter) {
  applyDateFilter(obj)
  queryParams.value.page = 1
  getData()
}

function handleUpdateIdFilter(obj: BTableIdFilter) {
  applyIdFilter(obj)
  queryParams.value.page = 1
  getData()
}

function handleUpdateSort(obj: BTableSort) {
  applySort(obj)
  getData()
}

function handleUpdatePrevPage(page: number) {
  queryParams.value.page = page
  getData()
}

function handleUpdateNextPage(page: number) {
  queryParams.value.page = page
  getData()
}

function handleUpdatePerPage(obj: BTablePerPage) {
  queryParams.value.page_size = obj.perPage
  queryParams.value.page = obj.page
  getData()
}

function handleEdit(item: object) {
  console.log('handleEdit', item)
}

function handleDelete(item: object) {
  console.log('handleDelete', item)
}

function handleUpdateChecked(checkedItems: Array<object>) {
  console.log(checkedItems)
}
</script>

<style lang="scss">
@use './assets/style.scss';

.theme-btn-container {
  text-align: center;
  margin: 1rem 0;
}

.theme-btn {
  outline: none;
  border: none;
  height: 26px;
  padding: 0px 12px;
  font-family: sans-serif;
  border-radius: 0.5rem;
  cursor: pointer;
  box-shadow: inset -4px -4px 2px rgba(100, 100, 100, 0.3);
}

.action-btn-container {
  display: flex;
  gap: 6px;

  button {
    border: none;
    height: 22px;
    padding: 0px 12px;
    border-radius: 6px;
    cursor: pointer;
    color: white;
    background-color: rgba(50, 50, 50, 0.5);
  }
}

.b--main-container {
  padding: 16px 16px;
  font-family: sans-serif, monospace;
}
</style>
