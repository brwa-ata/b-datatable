<template>
  <div
    class="lfl"
    :class="{ 'active-filter': selected.size }"
    ref="dropdownWrapper"
  >
    <div
      class="lfl__toggle"
      @click="toggleDropDown()"
    >
      <button
        class="lfl__icon-btn"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          fill="currentColor"
          viewBox="0 0 16 16"
        >
          <path
            fill-rule="evenodd"
            d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
          />
        </svg>
      </button>
      <input
        readonly
        class="lfl__display-input"
        :value="selected.size ? t('selected', { count: selected.size }) : ''"
        :placeholder="selected.size ? '' : t('searchPlaceholder')"
      />
    </div>

    <div
      v-if="showDropdown"
      class="lfl__dropdown"
    >
      <!-- toolbar -->
      <div class="lfl__toolbar">
        <div
          class="lfl__segment"
          role="radiogroup"
        >
          <label
            class="lfl__seg"
            :class="{ 'lfl__seg--active': lookup === 'in' }"
          >
            <input
              v-model="lookup"
              type="radio"
              value="in"
              class="lfl__seg-input"
            />
            {{ t('in') }}
          </label>
          <label
            class="lfl__seg"
            :class="{ 'lfl__seg--active': lookup === 'not_in' }"
          >
            <input
              v-model="lookup"
              type="radio"
              value="not_in"
              class="lfl__seg-input"
            />
            {{ t('notIn') }}
          </label>
        </div>
        <div class="lfl__actions">
          <button
            class="lfl__btn lfl__btn--clear"
            type="button"
            @click="clearFilter()"
          >
            {{ t('clear') }}
          </button>
          <button
            class="lfl__btn lfl__btn--apply"
            type="button"
            @click="applyFilter()"
          >
            {{ t('filter') }}
          </button>
        </div>
      </div>

      <!-- search -->
      <div class="lfl__search-wrap">
        <input
          v-model="searchText"
          :id="`list-filter-local-input__${props.columnKey}`"
          type="search"
          class="lfl__search-input"
          :placeholder="t('searchPlaceholder')"
        />
      </div>

      <!-- list -->
      <div
        class="lfl__list"
        ref="containerRef"
        @scroll.passive="onScroll"
      >
        <div
          class="lfl__list-sizer"
          :style="{ height: `${totalHeight}px` }"
        >
          <div
            class="lfl__list-window"
            :style="{ transform: `translateY(${offsetY}px)` }"
          >
            <div
              v-for="row in visibleItems"
              :key="row.index"
              class="lfl__list-item"
              @click="toggleValue(row.item)"
            >
              <span class="lfl__check-icon">
                <svg
                  v-if="selected.has(row.item)"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  color="currentColor"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path
                    d="M5 13.2592L7.58583 15.9568C8.2525 16.6523 8.58583 17.0001 9.00004 17.0001C9.41425 17.0001 9.74759 16.6523 10.4143 15.9568L19 7.00006"
                  ></path>
                </svg>
              </span>
              {{ row.item }}
            </div>
          </div>
        </div>

        <div
          v-if="!filteredList.length"
          class="lfl__empty"
        >
          {{ t('noOptions') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { uniqueColumnValues, type LocalListLookup } from './localFilter'
import { useVirtualList } from '../useVirtualList'
import { useLocale } from '../../i18n'

// Keep in sync with the `.lfl__list-item` height in the stylesheet below.
const ITEM_HEIGHT = 32

const props = defineProps<{
  columnKey: string
  data: Array<Record<string, unknown>>
  // Already-applied state; rendered as applied, nothing is emitted for it.
  initialLookup?: LocalListLookup
  initialValues?: unknown[]
}>()

const emit = defineEmits<{
  'value-changed': [payload: { key: string; lookup: LocalListLookup; values: unknown[] }]
}>()

const { t } = useLocale()
const dropdownWrapper = ref<HTMLDivElement | null>(null)
const showDropdown = ref(false)
const searchText = ref('')
const lookup = ref<LocalListLookup>(props.initialLookup || 'in')
const selected = ref<Set<unknown>>(new Set(props.initialValues ?? []))

// Distinct values for this column, derived from the full data set.
// Computed lazily: only evaluated while the dropdown is open (where it is read).
const options = computed(() => uniqueColumnValues(props.data, props.columnKey))

const filteredList = computed(() => {
  if (!searchText.value) return options.value
  const query = searchText.value.toLowerCase()
  return options.value.filter((value) => String(value).toLowerCase().includes(query))
})

const { containerRef, onScroll, totalHeight, offsetY, visibleItems } = useVirtualList(filteredList, {
  itemHeight: ITEM_HEIGHT,
})

// Toggling a row swaps the checked/unchecked <svg>, so by the time this listener
// runs the clicked icon is already detached and `contains(e.target)` is false.
// `composedPath()` is snapshotted when the event is dispatched, so it still holds
// the original ancestors and tells us the click started inside the dropdown.
function onClickOutside(e: MouseEvent) {
  if (!dropdownWrapper.value) return
  const path = typeof e.composedPath === 'function' ? e.composedPath() : []
  if (path.includes(dropdownWrapper.value) || dropdownWrapper.value.contains(e.target as Node)) return
  showDropdown.value = false
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))

function toggleDropDown() {
  showDropdown.value = !showDropdown.value
  if (showDropdown.value) {
    nextTick(() => {
      document.getElementById(`list-filter-local-input__${props.columnKey}`)?.focus()
    })
  }
}

function toggleValue(value: unknown) {
  const next = new Set(selected.value)
  if (next.has(value)) {
    next.delete(value)
  } else {
    next.add(value)
  }
  selected.value = next
}

function emitChange() {
  emit('value-changed', { key: props.columnKey, lookup: lookup.value, values: [...selected.value] })
}

function clearFilter() {
  selected.value = new Set()
  searchText.value = ''
  emitChange()
  showDropdown.value = false
}

function applyFilter() {
  emitChange()
  showDropdown.value = false
}
</script>

<style lang="scss" scoped>
.lfl {
  width: 100%;
  min-width: 70px;
  position: relative;
  height: 100%;

  &__toggle {
    height: 100%;
    display: flex;
    align-items: center;
    cursor: pointer;
  }

  &__icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    margin-inline-end: 4px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    color: inherit;

    &:hover {
      background-color: rgba(0, 0, 0, 0.08);
    }
  }

  &__display-input {
    flex: 1;
    min-width: 0;
    // zero basis: the input fills the cell without its default ~150px
    // intrinsic width pushing the column wider than its header
    width: 0;
    outline: none;
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 13px;
    color: inherit;

    &::placeholder {
      font-size: 13px;
      color: var(--b-input-placeholder);
    }
  }

  &__dropdown {
    position: absolute;
    top: calc(100% + 4px);
    inset-inline-start: 0;
    z-index: 1000;
    min-width: 240px;
    max-width: 300px;
    background-color: var(--b-dropdown-bg, #fff);
    border: 1px solid var(--b-dropdown-border, rgba(0, 0, 0, 0.12));
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    overflow: hidden;
  }

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-bottom: 1px solid var(--b-dropdown-border, rgba(0, 0, 0, 0.1));
  }

  &__segment {
    display: inline-flex;
    align-items: center;
    padding: 2px;
    background-color: rgba(118, 118, 128, 0.12);
    border-radius: 8px;

    .b__theme-dark & {
      background-color: rgba(118, 118, 128, 0.24);
    }
  }

  &__seg-input {
    position: absolute;
    width: 0;
    height: 0;
    opacity: 0;
    pointer-events: none;
  }

  &__seg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 3px 14px;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.4;
    border-radius: 6px;
    cursor: pointer;
    white-space: nowrap;
    user-select: none;
    color: var(--b-dropdown-text, inherit);
    transition:
      background-color 0.2s ease,
      box-shadow 0.2s ease,
      color 0.2s ease;

    &--active {
      background-color: #fff;
      color: #000;
      box-shadow:
        0 1px 3px rgba(0, 0, 0, 0.12),
        0 1px 1px rgba(0, 0, 0, 0.08);

      .b__theme-dark & {
        background-color: #636366;
        color: #fff;
        box-shadow:
          0 1px 3px rgba(0, 0, 0, 0.3),
          0 1px 1px rgba(0, 0, 0, 0.2);
      }
    }
  }

  &__actions {
    display: flex;
    gap: 6px;
  }

  &__btn {
    height: 26px;
    padding: 0 10px;
    font-size: 12px;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    white-space: nowrap;

    &--clear {
      background-color: transparent;
      color: var(--b-dropdown-text, inherit);

      &:hover {
        background-color: rgba(0, 0, 0, 0.09);
      }
    }

    &--apply {
      background-color: var(--b-dropdown-hover, rgba(0, 0, 0, 1));
      color: var(--b-dropdown-text, inherit);

      &:hover {
        background-color: rgba(0, 0, 0, 0.15);
      }
    }
  }

  &__search-wrap {
    padding: 8px 10px;
    border-bottom: 1px solid var(--b-dropdown-border, rgba(0, 0, 0, 0.1));
  }

  &__search-input {
    width: 100%;
    height: 28px;
    padding: 0 8px;
    font-size: 12px;
    outline: none;
    border: 1px solid var(--b-dropdown-border, rgba(0, 0, 0, 0.2));
    border-radius: 6px;
    background: transparent;
    color: var(--b-dropdown-text, inherit);

    &::placeholder {
      opacity: 0.8;
    }

    &:focus {
      border: 1px solid var(--b-color-blue);
    }
  }

  &__list {
    max-height: 220px;
    overflow-y: auto;
    padding: 4px 0;
  }

  // Virtual scroll: the sizer holds the full scroll height while only the
  // rows inside the window are rendered.
  &__list-sizer {
    position: relative;
  }

  &__list-window {
    position: absolute;
    top: 0;
    inset-inline: 0;
    will-change: transform;
  }

  &__list-item {
    display: flex;
    align-items: center;
    height: 32px; // fixed: the virtual scroller measures rows by this value
    padding: 0 10px;
    font-size: 13px;
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    color: var(--b-dropdown-text, inherit);

    &:hover {
      background-color: var(--b-dropdown-hover, rgba(0, 0, 0, 0.05));
    }
  }

  &__check-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    flex-shrink: 0;
    color: var(--b-color-blue);
  }

  &__empty {
    padding: 12px 10px;
    font-size: 13px;
    text-align: center;
    color: var(--b-input-placeholder);
  }
}
</style>
