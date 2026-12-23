<template>
  <div
    class="b-dt"
    :dir="dir"
  >
    <!-- toolbar -->
    <div
      class="b-dt__toolbar"
      :class="`b-dt__toolbar--${props.theme}`"
    >
      <!-- custom slot: occupies left side, pushes toolbar buttons to the right -->
      <div class="b-dt__toolbar-slot">
        <slot name="prepend-table-toolbar" />
      </div>

      <!-- number of filtered columns; their names on hover / focus -->
      <div
        v-if="filteredColumnTitles.length"
        class="b-dt__filtered"
        tabindex="0"
        :aria-label="`${t('filteredColumns')}: ${filteredColumnTitles.join(', ')}`"
      >
        <span class="b-dt__filtered-badge">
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
            aria-hidden="true"
          >
            <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z"></path>
          </svg>
          {{ filteredColumnTitles.length.toLocaleString() }}
        </span>
        <div
          class="b-dt__filtered-list"
          role="tooltip"
        >
          <div class="b-dt__filtered-title">{{ t('filteredColumns') }}</div>
          <ul>
            <li
              v-for="title in filteredColumnTitles"
              :key="title"
            >
              {{ title }}
            </li>
          </ul>
        </div>
      </div>

      <!-- left actions (grouped in a rounded pill) -->
      <div
        v-if="hasLeftActions"
        class="b-dt__toolbar-left"
        :style="toolbarBgStyle"
      >
        <button
          v-if="props.showResetBtn"
          class="b-dt__tool-btn"
          type="button"
          :data-tooltip="t('refresh')"
          :aria-label="t('refresh')"
          :disabled="props.loading"
          :class="{ 'b-dt__btn-disabled': props.loading }"
          @click="handleReset"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            :color="props.theme === 'light' ? '#000000' : '#ffffff'"
            fill="none"
            :stroke="props.theme === 'light' ? '#000000' : '#ffffff'"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M20.4879 15C19.2524 18.4956 15.9187 21 12 21C7.02943 21 3 16.9706 3 12C3 7.02943 7.02943 3 12 3C15.7292 3 18.9286 5.26806 20.2941 8.5"
            ></path>
            <path d="M15 9H18C19.4142 9 20.1213 9 20.5607 8.56066C21 8.12132 21 7.41421 21 6V3"></path>
          </svg>
        </button>

        <button
          v-if="props.showSearchBtn"
          class="b-dt__tool-btn"
          type="button"
          :data-tooltip="t('search')"
          :aria-label="t('search')"
          :disabled="props.loading"
          :class="{ 'b-dt__btn-disabled': props.loading }"
          @click="handleSearch()"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            :color="props.theme === 'light' ? '#000000' : '#ffffff'"
            fill="none"
            :stroke="props.theme === 'light' ? '#000000' : '#ffffff'"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M17 17L21 21"></path>
            <path
              d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z"
            ></path>
          </svg>
        </button>

        <button
          v-if="props.showPrintBtn"
          class="b-dt__tool-btn"
          type="button"
          :data-tooltip="t('print')"
          :aria-label="t('print')"
          :disabled="props.loading"
          :class="{ 'b-dt__btn-disabled': props.loading }"
          @click="handlePrint()"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            :color="props.theme === 'light' ? '#000000' : '#ffffff'"
            fill="none"
            :stroke="props.theme === 'light' ? '#000000' : '#ffffff'"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M17 17H18.6667C19.9128 17 20.5359 17 21 16.7321C21.304 16.5565 21.5565 16.304 21.732 16C22 15.5359 22 14.9128 22 13.6667C22 11.1744 22 9.9282 21.4641 9C21.113 8.39192 20.6081 7.88697 20 7.5359C19.0718 7 17.8256 7 15.3333 7H8.66667C6.17436 7 4.9282 7 4 7.5359C3.39192 7.88697 2.88697 8.39192 2.5359 9C2 9.9282 2 11.1744 2 13.6667C2 14.9128 2 15.5359 2.26795 16C2.44349 16.304 2.69596 16.5565 3 16.7321C3.4641 17 4.08718 17 5.33333 17H7"
            ></path>
            <path
              d="M17 7V5C17 3.58579 17 2.87868 16.5607 2.43934C16.1213 2 15.4142 2 14 2H10C8.58579 2 7.87868 2 7.43934 2.43934C7 2.87868 7 3.58579 7 5V7"
            ></path>
            <path
              d="M17 14V19C17 20.4142 17 21.1213 16.5607 21.5607C16.1213 22 15.4142 22 14 22H10C8.58579 22 7.87868 22 7.43934 21.5607C7 21.1213 7 20.4142 7 19V14H17Z"
            ></path>
            <path
              d="M18.8748 10.25H18.7498M18.9998 10.25C18.9998 10.3881 18.8879 10.5 18.7498 10.5C18.6117 10.5 18.4998 10.3881 18.4998 10.25C18.4998 10.1119 18.6117 10 18.7498 10C18.8879 10 18.9998 10.1119 18.9998 10.25Z"
            ></path>
          </svg>
        </button>

        <button
          v-if="props.showExportToExcelBtn"
          class="b-dt__tool-btn b-dt__tool-btn--excel"
          type="button"
          :data-tooltip="t('exportToExcel')"
          :aria-label="t('exportToExcel')"
          :disabled="props.loading || props.exportLoading"
          :class="{ 'b-dt__btn-disabled': props.loading || props.exportLoading }"
          @click="handleExcel"
        >
          <svg
            v-if="!props.exportLoading"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            :color="props.theme === 'light' ? '#000000' : '#ffffff'"
            fill="none"
            :stroke="props.theme === 'light' ? '#000000' : '#ffffff'"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M19.5 11C19.5 10.1825 19.5 9.4306 19.3478 9.06306C19.1955 8.69552 18.9065 8.40649 18.3284 7.82843L13.5919 3.09188C13.093 2.593 12.8436 2.34355 12.5345 2.19575C12.4702 2.165 12.4044 2.13772 12.3372 2.11401C12.0141 2 11.6614 2 10.9558 2C7.71082 2 6.08831 2 4.98933 2.88607C4.76731 3.06508 4.56508 3.26731 4.38607 3.48933C3.5 4.58831 3.5 6.21082 3.5 9.45584V14C3.5 17.7712 3.5 19.6569 4.67157 20.8284C5.84315 22 7.72876 22 11.5 22H19.5M12.5 2.5V3C12.5 5.82843 12.5 7.24264 13.3787 8.12132C14.2574 9 15.6716 9 18.5 9H19"
            ></path>
            <path
              d="M13.5 13.9998V16.9998C13.5 17.9426 13.5 18.414 13.7929 18.7069C14.0858 18.9998 14.5572 18.9998 15.5 18.9998M8 14L9.5 16.5M9.5 16.5L11 19M9.5 16.5L11 14M9.5 16.5L8 19"
            ></path>
            <path
              d="M20.5 14H19C18.4477 14 18 14.4477 18 15V15.5C18 16.0523 18.4477 16.5 19 16.5H19.5C20.0523 16.5 20.5 16.9477 20.5 17.5V18C20.5 18.5523 20.0523 19 19.5 19H18"
            ></path>
          </svg>

          <svg
            v-else
            class="b-dt__spinner"
            xmlns="http://www.w3.org/2000/svg"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-dasharray="31.416"
              stroke-dashoffset="10"
            />
          </svg>
        </button>

        <!-- show/hide table columns -->
        <div
          v-if="props.showToggleHeaderBtn"
          class="b-dt__columns"
          ref="columnsWrapper"
        >
          <button
            class="b-dt__tool-btn"
            type="button"
            :data-tooltip="t('toggleColumns')"
            :aria-label="t('toggleColumns')"
            :aria-expanded="showColumnsDropdown"
            :disabled="props.loading"
            :class="{ 'b-dt__btn-disabled': props.loading }"
            @click="showColumnsDropdown = !showColumnsDropdown"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              :color="props.theme === 'light' ? '#000000' : '#ffffff'"
              fill="none"
              :stroke="props.theme === 'light' ? '#000000' : '#ffffff'"
              stroke-width="1"
            >
              <path
                d="M3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088Z"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>
              <path d="M2.5 9L21.5 9"></path>
              <path d="M2.5 13L21.5 13"></path>
              <path d="M2.5 17L21.5 17"></path>
              <path
                d="M12 21.5L12 9"
                stroke-linecap="round"
              ></path>
            </svg>
          </button>
          <div
            v-if="showColumnsDropdown"
            class="b-dt__columns-dropdown"
          >
            <ul class="b-dt__col-panel">
              <li
                v-for="(key, index) in columnOrder"
                :key="key"
                class="b-dt__columns-item b-dt__reorder-item"
                :class="{
                  'b-dt__reorder-item--dragging': dragSourceIndex === index,
                  'b-dt__reorder-item--dragover': dragOverIndex === index && dragSourceIndex !== index,
                }"
                draggable="true"
                @click="toggleColumn(key)"
                @dragstart="onDragStart($event, index)"
                @dragover="onDragOver($event, index)"
                @drop="onDrop($event, index)"
                @dragend="onDragEnd"
              >
                <span
                  class="b-dt__reorder-handle"
                  @click.stop
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path
                      d="M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"
                    />
                  </svg>
                </span>
                <span class="b-dt__columns-check">
                  <svg
                    v-if="!hiddenColumns.has(key)"
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path
                      d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"
                    />
                  </svg>
                </span>
                {{ props.headers.find((h) => h.key === key)?.title ?? key }}
              </li>
            </ul>
            <div class="b-dt__reorder-footer">
              <button
                type="button"
                class="b-dt__reorder-reset-btn"
                @click="resetColumnOrder"
              >
                {{ t('restoreDefault') }}
              </button>
            </div>
          </div>
        </div>

        <!-- saved views -->
        <div
          v-if="viewsEnabled"
          ref="viewsWrapper"
          class="b-dt__columns"
        >
          <button
            class="b-dt__tool-btn"
            type="button"
            :data-tooltip="t('savedViews')"
            :aria-label="t('savedViews')"
            aria-haspopup="dialog"
            :aria-expanded="showViewsDropdown"
            :disabled="props.loading"
            :class="{ 'b-dt__btn-disabled': props.loading }"
            @click="showViewsDropdown = !showViewsDropdown"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              :stroke="props.theme === 'light' ? '#000000' : '#ffffff'"
              stroke-width="1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M4 17.98V9.71C4 6.07 4 4.25 5.17 3.12C6.34 2 8.23 2 12 2C15.77 2 17.66 2 18.83 3.12C20 4.25 20 6.07 20 9.71V17.98C20 20.29 20 21.45 19.23 21.86C17.73 22.67 14.92 19.98 13.59 19.17C12.81 18.7 12.43 18.47 12 18.47C11.57 18.47 11.19 18.7 10.41 19.17C9.08 19.98 6.27 22.67 4.77 21.86C4 21.45 4 20.29 4 17.98Z"
              ></path>
            </svg>
          </button>
          <div
            v-if="showViewsDropdown"
            class="b-dt__columns-dropdown b-dt__views"
            role="dialog"
            :aria-label="t('savedViews')"
          >
            <ul class="b-dt__col-panel">
              <li
                v-if="!views.length"
                class="b-dt__views-empty"
              >
                {{ t('noSavedViews') }}
              </li>
              <li
                v-for="view in views"
                :key="view.name"
                class="b-dt__columns-item b-dt__view-item"
                @click="applyView(view)"
              >
                <span class="b-dt__view-name">{{ view.name }}</span>
                <button
                  type="button"
                  class="b-dt__view-delete"
                  :title="t('deleteView')"
                  :aria-label="`${t('deleteView')}: ${view.name}`"
                  @click.stop="deleteView(view.name)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path
                      d="M2.15 2.15a.5.5 0 0 1 .7 0L8 7.29l5.15-5.14a.5.5 0 0 1 .7.7L8.71 8l5.14 5.15a.5.5 0 0 1-.7.7L8 8.71l-5.15 5.14a.5.5 0 0 1-.7-.7L7.29 8 2.15 2.85a.5.5 0 0 1 0-.7z"
                    />
                  </svg>
                </button>
              </li>
            </ul>
            <form
              class="b-dt__views-form"
              @submit.prevent="saveCurrentView"
            >
              <input
                v-model="newViewName"
                class="b-dt__views-input"
                type="text"
                maxlength="60"
                :placeholder="t('viewName')"
                :aria-label="t('viewName')"
              />
              <button
                type="submit"
                class="b-dt__reorder-reset-btn b-dt__views-save"
                :disabled="!newViewName.trim()"
              >
                {{ t('save') }}
              </button>
            </form>
          </div>
        </div>
      </div>

      <!-- right: per-page + pagination -->
      <div class="b-dt__toolbar-right">
        <!-- per-page dropdown -->
        <div
          v-if="props.showPerPageBtn"
          class="b-dt__perpage"
          ref="perPageWrapper"
        >
          <button
            class="b-dt__perpage-btn"
            type="button"
            :disabled="props.loading"
            :class="{ 'b-dt__btn-disabled': props.loading }"
            :style="toolbarBgStyle"
            :data-tooltip="t('rowsPerPage')"
            :aria-label="t('rowsPerPage')"
            :aria-expanded="showPerPageDropdown"
            @click="showPerPageDropdown = !showPerPageDropdown"
          >
            {{ props.perPage }}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              color="currentColor"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9"></path>
            </svg>
          </button>
          <ul
            v-if="showPerPageDropdown"
            class="b-dt__perpage-dropdown"
          >
            <li
              v-for="opt in perPageList"
              :key="opt"
              class="b-dt__perpage-option"
              :class="{ 'b-dt__perpage-option--active': props.perPage === opt }"
              @click="setPerPage(opt)"
            >
              {{ opt }}
            </li>
          </ul>
        </div>

        <template v-if="props.showPrevAndNextBtn">
          <!-- total count badge -->
          <span
            class="b-dt__count-badge"
            :style="toolbarBgStyle"
            :data-tooltip="t('records', { count: (props.apiData.count || 0).toLocaleString() })"
          >
            {{ (props.apiData.count || 0).toLocaleString() }}
          </span>

          <!-- prev / page / next (unified segmented pill) -->
          <div
            class="b-dt__pager"
            :style="toolbarBgStyle"
          >
            <button
              class="b-dt__pager-btn"
              type="button"
              :disabled="props.page <= 1 || props.loading || !props.apiData.previous"
              :data-tooltip="t('previousPage')"
              :aria-label="t('previousPage')"
              @click="prevPage()"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="22"
                height="22"
                color="currentColor"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18"></path>
              </svg>
            </button>

            <span class="b-dt__pager-info">{{ props.page }} / {{ props.pageCount }}</span>

            <button
              class="b-dt__pager-btn"
              type="button"
              :disabled="props.loading || !props.apiData.next"
              :data-tooltip="t('nextPage')"
              data-tooltip-align="end"
              :aria-label="t('nextPage')"
              @click="nextPage()"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="22"
                height="22"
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
          </div>
        </template>

        <slot name="append-table-toolbar" />
      </div>
    </div>

    <!-- bulk actions for the checked rows (hidden for now: flip BULK_BAR_ENABLED to bring it back) -->
    <div
      v-if="BULK_BAR_ENABLED && props.showSelect && checkedItems.length"
      class="b-dt__bulk"
      :class="`b-dt__bulk--${props.theme}`"
      role="region"
      :aria-label="t('selected', { count: checkedItems.length })"
    >
      <span class="b-dt__bulk-count">{{ t('selected', { count: checkedItems.length.toLocaleString() }) }}</span>
      <div class="b-dt__bulk-actions">
        <slot
          name="bulk-actions"
          :items="checkedItems"
          :count="checkedItems.length"
          :clear="clearSelection"
          :export-csv="() => exportCsv(checkedItems)"
        />
      </div>
      <button
        type="button"
        class="b-dt__bulk-clear"
        @click="clearSelection"
      >
        {{ t('clearSelection') }}
      </button>
    </div>

    <!-- table -->
    <BTable
      ref="btableRef"
      :headers="visibleHeaders"
      :items="tableItems"
      :height="props.height"
      :hover="props.hover"
      :density="props.density"
      :loading="props.loading"
      :fixed-header="props.fixedHeader"
      :border="props.border"
      :local-search="props.localSearch"
      :local-sort="props.localSort"
      :show-expand="props.showExpand"
      :show-select="props.showSelect"
      :use-virtual-scroll="props.useVirtualScroll"
      :theme="props.theme"
      :itemKey="props.itemKey"
      :row-props="getRowProps"
      :row-class="props.rowClass"
      :initial-sort="storedFilters.sort"
      :multi-sort="props.multiSort"
      :resizable-columns="props.resizableColumns"
      :column-widths="columnWidths"
      :keyboard-navigation="props.keyboardNavigation"
      :group-by="props.groupBy"
      :error="props.error"
      @update:sort="handleSort"
      @update:sort-state="handleSortState"
      @update:column-widths="handleColumnWidths"
      @update:cell="(obj: BTableCellEdit) => emit('update:cell', obj)"
      @click:retry="emit('click:retry')"
      @update:currentItems="handleCurrentItems"
      @row:expand="handleExpand"
      @update:expanded="handleUpdateExpanded"
      @update:checked="handleUpdateChecked"
      @click:row="handleRowClick"
      @db-click:row="handleRowDblClick"
      :copy-on-cell-click="props.copyOnCellClick"
      :cell-tooltip="props.cellTooltip"
      v-bind="$attrs"
    >
      <template
        #headers="{
          columns,
          getSortIcon,
          getSortIndex,
          getHeaderAttrs,
          getCellAttrs,
          getLeadAttrs,
          isResizable,
          startResize,
          resetColumnWidth,
          toggleSort,
          isAllChecked,
          isIndeterminate,
          toggleAllChecked,
        }"
      >
        <tr>
          <th
            v-if="props.showExpand"
            class="b__expand-th"
            v-bind="getLeadAttrs('expand')"
            :style="{ backgroundColor: props.headerRowBgColor }"
          ></th>
          <th
            v-if="props.showSelect"
            class="b__select-th"
            v-bind="getLeadAttrs('select')"
            :style="{ backgroundColor: props.headerRowBgColor }"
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
            v-for="column in columns"
            :key="column.key"
            v-bind="withHeaderProps(column, getHeaderAttrs)"
            :style="{ backgroundColor: props.headerRowBgColor }"
            @click="column.sortable ? toggleSort(column.key, $event) : null"
          >
            <div
              class="b__header-content"
              :style="column.align ? { justifyContent: column.align } : {}"
            >
              {{ column.title }}
              <span
                v-if="column.sortable"
                class="b__sort-icon"
              >
                <component
                  :is="getSortIcon(column.key).component"
                  :class="getSortIcon(column.key).class"
                />
                <span
                  v-if="getSortIndex(column.key)"
                  class="b__sort-index"
                >
                  {{ getSortIndex(column.key) }}
                </span>
              </span>
            </div>
            <span
              v-if="isResizable(column)"
              class="b__resize-handle"
              role="separator"
              aria-orientation="vertical"
              :aria-label="t('resizeColumn')"
              @pointerdown="startResize($event, column.key)"
              @click.stop
              @dblclick.stop="resetColumnWidth(column.key)"
            />
          </th>
        </tr>

        <!-- filter row -->
        <tr>
          <td
            v-if="props.showExpand"
            v-bind="getLeadAttrs('expand')"
            :style="{ backgroundColor: props.filterHeaderRowBgColor }"
            class="b__expand-th"
          ></td>
          <td
            v-if="props.showSelect"
            v-bind="getLeadAttrs('select')"
            :style="{ backgroundColor: props.filterHeaderRowBgColor }"
            class="b__select-th"
          ></td>
          <template
            v-for="column in columns"
            :key="column.key"
          >
            <td
              class="b-dt__filter-cell"
              v-bind="withHeaderProps(column, getCellAttrs)"
              :style="{ backgroundColor: props.filterHeaderRowBgColor }"
            >
              <!-- local (client-side) filters: filter the in-memory data, no backend request -->
              <template v-if="props.localFilter">
                <TextFilterLocal
                  v-if="column.filterType === 'text'"
                  :key="`ltext-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column-key="column.key"
                  :default-symbol="localTextSymbol(column.defaultSymbol)"
                  :initial-symbol="localFilterOf(column.key, 'text')?.symbol"
                  :initial-value="localFilterOf(column.key, 'text')?.value"
                  @value-changed="applyLocalTextFilter"
                />
                <NumberFilterLocal
                  v-else-if="column.filterType === 'number'"
                  :key="`lnumber-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column-key="column.key"
                  :initial-symbol="localFilterOf(column.key, 'number')?.symbol"
                  :initial-value="localFilterOf(column.key, 'number')?.value"
                  @value-changed="applyLocalNumberFilter"
                />
                <IdFilter
                  v-else-if="column.filterType === 'id'"
                  :key="`lid-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column="column.key"
                  :initial-value="localFilterOf(column.key, 'text')?.value ?? ''"
                  @value-changed="applyLocalIdFilter"
                />
                <ListFilterLocal
                  v-else-if="column.filterType === 'list'"
                  :key="`llist-${column.key}-${filterEpoch}`"
                  :column-key="column.key"
                  :data="dataRows"
                  :initial-lookup="localFilterOf(column.key, 'list')?.lookup"
                  :initial-values="localFilterOf(column.key, 'list')?.values"
                  @value-changed="applyLocalListFilter"
                />
                <DateFilter
                  v-else-if="column.filterType === 'date'"
                  :key="`ldate-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column="column.key"
                  :theme="props.theme"
                  :initial-after="localFilterOf(column.key, 'date')?.after ?? null"
                  :initial-before="localFilterOf(column.key, 'date')?.before ?? null"
                  @value-changed="applyLocalDateFilter"
                />
              </template>

              <!-- remote (backend) filters -->
              <template v-else>
                <TextFilter
                  v-if="column.filterType === 'text'"
                  :key="`text-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column="column.column"
                  :default-symbol="column?.defaultSymbol ?? props.defaultTextSymbol"
                  :initial-symbol="storedTextSymbol(column.column)"
                  :initial-value="storedFilters.text[column.column ?? '']?.value ?? ''"
                  @value-changed="applyTextFilter"
                />
                <NumberFilter
                  v-else-if="column.filterType === 'number'"
                  :key="`number-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column="column.column"
                  :columns="column.columns ? column.columns : []"
                  :complex="column.complex ? column.complex : false"
                  :initial-symbol="storedNumberSymbol(column.column)"
                  :initial-value="storedFilters.number[column.column ?? '']?.value ?? null"
                  @value-changed="applyNumberFilter"
                />
                <ListFilter
                  v-else-if="column.filterType === 'list' && column.list && column.list.length"
                  :key="`list-${column.key}-${filterEpoch}`"
                  :column="column.column"
                  :item-title="column.itemTitle"
                  :item-value="column.itemValue"
                  :list="column.list"
                  :initial-lookup="storedListLookup(column.column)"
                  :initial-values="storedFilters.list[column.column ?? '']?.values ?? []"
                  @value-changed="applyListFilter"
                />
                <IdFilter
                  v-else-if="column.filterType === 'id'"
                  :key="`id-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column="column.column"
                  :initial-value="storedFilters.id[column.column ?? '']?.value ?? ''"
                  @value-changed="applyIdFilter"
                />
                <DateFilter
                  v-else-if="column.filterType === 'date'"
                  :key="`date-${column.key}-${filterEpoch}`"
                  :title="column.title"
                  :column="column.column"
                  :theme="props.theme"
                  :initial-after="storedFilters.date[column.column ?? '']?.after ?? null"
                  :initial-before="storedFilters.date[column.column ?? '']?.before ?? null"
                  @value-changed="applyDateFilter"
                />
              </template>
            </td>
          </template>
        </tr>
      </template>

      <template
        v-for="(tdItem, tdIndex) in props.bodySlots"
        :key="tdIndex"
        v-slot:[`item.${tdItem}`]="{ index, item }"
      >
        <div v-if="tdItem === 'counter_column'">{{ index + 1 }}</div>
        <div v-else>
          <slot
            :name="tdItem"
            :item="item"
          />
        </div>
      </template>

      <template #b-expanded-row="{ index, item }">
        <slot
          name="expanded-row"
          :item="item"
          :index="index"
        />
      </template>

      <template #no-results-text>
        <div
          v-if="hasActiveFilters"
          class="b__state"
        >
          <span>{{ t('noResultsForFilters') }}</span>
          <button
            type="button"
            class="b__state-btn"
            @click="clearAllFilters"
          >
            {{ t('clearFilters') }}
          </button>
        </div>
        <slot
          v-else
          name="no-data"
        >
          {{ t('noResults') }}
        </slot>
      </template>

      <template
        v-if="$slots.error"
        #error="scope"
      >
        <slot
          name="error"
          v-bind="scope"
        />
      </template>

      <template
        v-if="$slots['group-header']"
        #group-header="scope"
      >
        <slot
          name="group-header"
          v-bind="scope"
        />
      </template>

      <template
        v-if="props.showTotals && props?.apiData?.footer"
        #footer="{ columns, getCellAttrs, getLeadAttrs }"
      >
        <tr class="b__sticky-table-footer">
          <td
            v-if="props.showExpand"
            v-bind="getLeadAttrs('expand')"
            :style="{ backgroundColor: props.headerRowBgColor }"
          />
          <td
            v-if="props.showSelect"
            v-bind="getLeadAttrs('select')"
            :style="{ backgroundColor: props.headerRowBgColor }"
          />
          <td
            v-for="(footer, footerIndex) in columns"
            :key="footerIndex"
            v-bind="getCellAttrs(footer)"
            :style="{ backgroundColor: props.headerRowBgColor, ...(footer.align ? { textAlign: footer.align } : {}) }"
            :class="props.footerClass"
          >
            <div v-if="footer.key === 'counter_column'" />
            <div v-else>{{ formatNumber(props.apiData.footer[footer.key]) }}</div>
          </td>
        </tr>
      </template>
    </BTable>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, getCurrentInstance, mergeProps } from 'vue'
import BTable from './BTable.vue'
import TextFilter from './filter/TextFilter.vue'
import NumberFilter from './filter/NumberFilter.vue'
import ListFilter from './filter/ListFilter.vue'
import DateFilter from './filter/DateFilter.vue'
import IdFilter from './filter/IdFilter.vue'
import TextFilterLocal from './filterLocal/TextFilterLocal.vue'
import NumberFilterLocal from './filterLocal/NumberFilterLocal.vue'
import ListFilterLocal from './filterLocal/ListFilterLocal.vue'
import {
  applyLocalFilters,
  cellValue,
  type LocalFilter,
  type LocalFilterMap,
  type LocalTextSymbol,
  type LocalNumberSymbol,
  type LocalListLookup,
} from './filterLocal/localFilter'
import { pinOrder } from './columns'
import { toCsv, downloadCsv } from '../utils/csv'
import { provideLocale } from '../i18n'
import type BDatatableProps from '../types'
import type {
  BTableCellEdit,
  BTableDateFilter,
  BTableFiltersChange,
  BTableIdFilter,
  BTableListFilter,
  BTableNumberFilter,
  BTablePerPage,
  BTableRestoredFilters,
  BTableSort,
  BTableStoredFilters,
  BTableTextFilter,
  BTableView,
  TableHeader,
} from '../types'

const props = withDefaults(defineProps<BDatatableProps>(), {
  hover: false,
  density: 'default',
  title: null,
  headers: () => [],
  bodySlots: () => [],
  apiData: () => ({ results: [], count: 0, next: '', previous: '' }),
  page: 1,
  perPage: 25,
  pageCount: 1,
  perPageOptions: () => [10, 25, 50, 100, 150],
  height: null,
  showTotals: false,
  totalItem: () => ({}),
  showSelect: false,
  showExpand: false,
  useVirtualScroll: true,
  loading: false,
  fixedHeader: false,
  border: () => ({ vertical: false, horizontal: true, table: false, tableBorderRadius: null }),
  localSearch: false,
  localSort: false,
  localFilter: false,
  storeTableHeaderInLocalStorage: false,
  storeFiltersInLocalStorage: false,
  showResetBtn: true,
  showSearchBtn: true,
  showPrintBtn: true,
  showExportToExcelBtn: true,
  exportLoading: false,
  showToggleHeaderBtn: true,
  showPerPageBtn: true,
  showPrevAndNextBtn: true,
  tableHeaderLocalStorageName: null,
  theme: 'light',
  itemKey: 'id',
  copyOnCellClick: false,
  cellTooltip: true,
  tableToolbarBgColor: '',
  footerClass: '',
  rowClass: '',
  defaultTextSymbol: '__istartswith',
  locale: null,
  dir: null,
  messages: null,
  multiSort: false,
  resizableColumns: false,
  keyboardNavigation: true,
  groupBy: null,
  error: null,
  showViewsBtn: false,
  syncFiltersWithUrl: false,
  urlParamName: null,
  localExport: false,
  exportFileName: null,
})

// Read in event handlers to see whether the host listens to `update:filters`.
const instance = getCurrentInstance()

// Translations + text direction; BTable and the filters below read the same context.
const { t, dir } = provideLocale(() => ({ locale: props.locale, dir: props.dir, messages: props.messages }))

const emit = defineEmits<{
  'update:data': [items: Array<object>]
  'update:text-filter': [obj: BTableTextFilter]
  'update:number-filter': [obj: BTableNumberFilter]
  'update:list-filter': [obj: BTableListFilter]
  'update:date-filter': [obj: BTableDateFilter]
  'update:id-filter': [obj: BTableIdFilter]
  'update:filters': [obj: BTableFiltersChange]
  'update:sort': [obj: BTableSort]
  'update:prev-page': [page: number]
  'update:next-page': [page: number]
  'update:per-page': [obj: BTablePerPage]
  'update:headers': [headers: TableHeader[]]
  'update:views': [views: BTableView[]]
  'update:column-widths': [widths: Record<string, number>]
  'update:cell': [obj: BTableCellEdit]
  'filters:restored': [obj: BTableRestoredFilters]
  'click:reset': []
  'click:search': []
  'click:print': []
  'click:export-to-excel': []
  'click:retry': []
  'row:expand': [row: object]
  'update:expanded': [rows: Array<object>]
  'update:checked': [rows: Array<object>]
  'click:row': [row: object]
  'db-click:row': [row: object]
}>()

// Saved views are hidden for now: `showViewsBtn` is ignored until this is turned back on.
// Views already saved in localStorage are left as they are.
const SAVED_VIEWS_AVAILABLE = false

const viewsEnabled = computed(() => SAVED_VIEWS_AVAILABLE && props.showViewsBtn && !!props.tableHeaderLocalStorageName)

const hasLeftActions = computed(
  () =>
    props.showResetBtn ||
    props.showSearchBtn ||
    props.showPrintBtn ||
    props.showExportToExcelBtn ||
    props.showToggleHeaderBtn ||
    viewsEnabled.value,
)

// When `tableToolbarBgColor` is provided, override the toolbar action backgrounds;
// otherwise fall back to the theme-driven color defined in CSS.
const toolbarBgStyle = computed(() => (props.tableToolbarBgColor ? { backgroundColor: props.tableToolbarBgColor } : {}))

const perPageList = computed(() => props.perPageOptions)
const perPageWrapper = ref<HTMLElement | null>(null)
const showPerPageDropdown = ref(false)
const columnsWrapper = ref<HTMLElement | null>(null)
const showColumnsDropdown = ref(false)
const viewsWrapper = ref<HTMLElement | null>(null)
const showViewsDropdown = ref(false)
const hiddenColumns = ref<Set<string>>(new Set())
const columnOrder = ref<Array<string>>([])
const dragSourceIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)
const btableRef = ref<{ clearChecked: () => void } | null>(null)

const headerByKey = computed(() => new Map(props.headers.map((header) => [header.key, header])))
const headerByColumn = computed(
  () => new Map(props.headers.filter((header) => header.column).map((header) => [header.column as string, header])),
)

// ============================================
// localStorage helpers
// ============================================
// Everything the table remembers lives under `tableHeaderLocalStorageName`, with a
// suffix per kind (`_order`, `_filters`, `_widths`, ...). Private mode or a full
// quota must never break the table: it just stops remembering.

function readStorage<T>(key: string | null): T | null {
  if (!key) return null
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

function writeStorage(key: string | null, value: unknown) {
  if (!key) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    //
  }
}

function removeStorage(key: string | null) {
  if (!key) return
  try {
    localStorage.removeItem(key)
  } catch {
    //
  }
}

/** `<name><suffix>` when the column layout is stored, else null. */
function layoutKey(suffix: string) {
  return props.storeTableHeaderInLocalStorage && props.tableHeaderLocalStorageName
    ? `${props.tableHeaderLocalStorageName}${suffix}`
    : null
}

// ============================================
// Filter state
// ============================================
// The filter row and the sorted column are the table's own state. `storedFilters`
// holds the backend filters exactly as they were emitted (keyed by `header.column`),
// `localFilters` the in-memory ones of a `localFilter` table (keyed by `header.key`).
// Both are what the filter inputs are drawn from: bumping `filterEpoch` remounts the
// inputs so they show the state after it was changed from outside an input (a view
// applied, filters cleared, reset).
//
// With `storeFiltersInLocalStorage` the backend filters are saved under `<name>_filters`;
// on load they are read back, fed to the inputs, and emitted once as `filters:restored`
// so the host can rebuild its query params and fire a single, already-filtered request.

const filterEpoch = ref(0)

function emptyStoredFilters(): BTableStoredFilters {
  return { text: {}, number: {}, list: {}, date: {}, id: {}, sort: null }
}

const filtersStorageKey = computed(() =>
  props.storeFiltersInLocalStorage && props.tableHeaderLocalStorageName
    ? `${props.tableHeaderLocalStorageName}_filters`
    : null,
)

// A filter is keyed by the column it queries; the list filter's own key carries the
// lookup (`status__in`), which is dropped so the stored key matches `header.column`.
function listBaseColumn(column: string) {
  return column.replace(/__(not_)?in$/, '')
}

/**
 * Only keep what the table still shows. A column dropped from `headers` since the
 * filters were saved has no input to display it, and silently filtering a table by
 * a column nobody can see is worse than losing the filter.
 */
function sanitizeFilters(saved: Partial<BTableStoredFilters> | null | undefined): BTableStoredFilters {
  const stored = emptyStoredFilters()
  if (!saved || typeof saved !== 'object') return stored

  const columns = new Set(props.headers.map((header) => header.column).filter(Boolean))
  const keys = new Set(props.headers.map((header) => header.key))

  for (const [column, filter] of Object.entries(saved.text ?? {})) {
    if (columns.has(column) && filter?.value) stored.text[column] = filter
  }
  for (const [column, filter] of Object.entries(saved.number ?? {})) {
    if (columns.has(column) && filter?.value !== null && filter?.value !== undefined) stored.number[column] = filter
  }
  for (const [column, filter] of Object.entries(saved.list ?? {})) {
    if (columns.has(column) && filter?.values?.length) stored.list[column] = filter
  }
  for (const [column, filter] of Object.entries(saved.date ?? {})) {
    if (columns.has(column) && filter?.after && filter?.before) stored.date[column] = filter
  }
  for (const [column, filter] of Object.entries(saved.id ?? {})) {
    if (columns.has(column) && filter?.value) stored.id[column] = filter
  }

  const sortBy = (saved.sort?.sortBy ?? []).filter((s) => s?.column && s?.direction && keys.has(s.column))
  if (sortBy.length) {
    stored.sort = { column: sortBy[0].column, direction: sortBy[0].direction, sortBy }
  } else if (saved.sort?.column && saved.sort?.direction && keys.has(saved.sort.column)) {
    stored.sort = { column: saved.sort.column, direction: saved.sort.direction }
  }

  return stored
}

function sanitizeLocalFilters(saved: LocalFilterMap | null | undefined): LocalFilterMap {
  const result: LocalFilterMap = {}
  if (!saved || typeof saved !== 'object') return result
  for (const [key, filter] of Object.entries(saved)) {
    if (headerByKey.value.has(key) && filter && typeof filter === 'object' && 'type' in filter) result[key] = filter
  }
  return result
}

// ============================================
// URL sync (syncFiltersWithUrl)
// ============================================
// The state is kept in one query parameter per table, so two tables on a page do not
// share it and the host's own parameters are left alone. The URL is rewritten with
// `history.replaceState` (keeping `history.state`, which Vue Router relies on) rather
// than pushed, so filtering does not fill the back button's history.

interface UrlState {
  f?: Partial<BTableStoredFilters>
  l?: LocalFilterMap
  p?: number
  pp?: number
}

const urlParam = computed(() => props.urlParamName || props.tableHeaderLocalStorageName || 'table')

function readUrlState(): UrlState | null {
  if (!props.syncFiltersWithUrl || typeof window === 'undefined') return null
  try {
    const raw = new URL(window.location.href).searchParams.get(urlParam.value)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? (parsed as UrlState) : null
  } catch {
    return null
  }
}

function compactFilters(filters: BTableStoredFilters) {
  const out: Partial<BTableStoredFilters> = {}
  for (const type of ['text', 'number', 'list', 'date', 'id'] as const) {
    if (Object.keys(filters[type]).length) Object.assign(out, { [type]: filters[type] })
  }
  if (filters.sort) out.sort = filters.sort
  return out
}

function writeUrlState() {
  if (!props.syncFiltersWithUrl || typeof window === 'undefined') return
  const state: UrlState = {}
  const filters = compactFilters(storedFilters.value)
  if (Object.keys(filters).length) state.f = filters
  if (Object.keys(localFilters.value).length) state.l = localFilters.value
  if (props.page > 1) state.p = props.page
  if (Object.keys(state).length) state.pp = props.perPage

  const url = new URL(window.location.href)
  if (Object.keys(state).length) url.searchParams.set(urlParam.value, JSON.stringify(state))
  else url.searchParams.delete(urlParam.value)
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url.href)
}

const urlState = readUrlState()

// The URL is the more specific source (a shared link), so it wins over localStorage.
const storedFilters = ref<BTableStoredFilters>(
  urlState ? sanitizeFilters(urlState.f) : sanitizeFilters(readStorage(filtersStorageKey.value)),
)

function saveStoredFilters() {
  writeStorage(filtersStorageKey.value, storedFilters.value)
}

if (urlState) saveStoredFilters()

function clearStoredFilters() {
  // Opt-in only: a host that does not store its filters may well be treating the
  // button as the plain refresh its tooltip calls it, and keeping its filters.
  if (!props.storeFiltersInLocalStorage) return

  storedFilters.value = emptyStoredFilters()
  // Remount the filter inputs so the header row empties along with the query.
  filterEpoch.value += 1
  removeStorage(filtersStorageKey.value)
}

// The lookup the input was left on (`__icontains`, `__gte`, ...) is the tail of the
// stored `columnQuery`, so nothing but the emitted object has to be kept.
function storedLookup(filter: BTableTextFilter | BTableNumberFilter | undefined) {
  return filter ? filter.columnQuery.slice(filter.column.length) : ''
}

function storedTextSymbol(column?: string) {
  return storedLookup(storedFilters.value.text[column ?? ''])
}

function storedNumberSymbol(column?: string) {
  return storedLookup(storedFilters.value.number[column ?? ''])
}

function storedListLookup(column?: string) {
  return storedFilters.value.list[column ?? '']?.column.endsWith('__not_in') ? 'not_in' : 'in'
}

/** The state in the shape `filters:restored` / `update:filters` hand to the host. */
function filtersPayload(filters: BTableStoredFilters = storedFilters.value): BTableRestoredFilters {
  return {
    text: Object.values(filters.text),
    number: Object.values(filters.number),
    list: Object.values(filters.list),
    date: Object.values(filters.date),
    id: Object.values(filters.id),
    sort: filters.sort ? sortEventPayload(filters.sort) : null,
  }
}

function sortEventPayload(sort: BTableSort | null): BTableSort {
  const sortBy = sort?.sortBy?.length
    ? sort.sortBy
    : sort?.column && sort?.direction
      ? [{ column: sort.column, direction: sort.direction }]
      : []
  return {
    column: sortBy[0]?.column ?? null,
    direction: sortBy[0]?.direction ?? null,
    sortBy,
    ordering: sortBy.map((s) => `${s.direction === 'desc' ? '-' : ''}${s.column.replaceAll('.', '__')}`).join(','),
  }
}

// Emitted from setup() rather than onMounted(): the host turns this payload into its
// query params and sends the first request from its own onMounted, which runs later.
// The filter inputs mount later still (`columnOrder` is only filled on mount), so
// waiting for them would cost an unfiltered request and a flash of unfiltered rows.
function emitRestoredFilters() {
  const restored = filtersPayload()
  const fromUrlPage = urlState?.p && urlState.p > 1 ? urlState.p : undefined
  if (fromUrlPage) restored.page = fromUrlPage
  if (fromUrlPage || (urlState?.pp && urlState.pp !== props.perPage)) restored.perPage = urlState?.pp ?? props.perPage

  const hasFilter =
    restored.text.length ||
    restored.number.length ||
    restored.list.length ||
    restored.date.length ||
    restored.id.length ||
    restored.sort ||
    restored.page ||
    restored.perPage
  if (hasFilter) emit('filters:restored', restored)
}

emitRestoredFilters()

/**
 * Tells the host the filters changed several at once (clear all, a saved view).
 *
 * A host listening to `update:filters` gets the whole new state in one event, so it
 * can rebuild its query and send one request. A host written before that event
 * existed still gets told: the change is replayed through the per-filter events it
 * already handles (a cleared filter first, then each new one), at the cost of one
 * event per filter that changed.
 */
function emitFiltersChange(reason: BTableFiltersChange['reason'], before: BTableStoredFilters) {
  const after = storedFilters.value
  const listeners = instance?.vnode.props ?? {}
  if (listeners['onUpdate:filters'] || listeners.onUpdateFilters) {
    emit('update:filters', { ...filtersPayload(after), reason })
    return
  }

  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
  for (const [column, filter] of Object.entries(before.text)) {
    if (!same(after.text[column], filter)) emit('update:text-filter', { ...filter, value: '' })
  }
  for (const [column, filter] of Object.entries(before.number)) {
    if (!same(after.number[column], filter))
      emit('update:number-filter', { ...filter, value: null as unknown as string })
  }
  for (const [column, filter] of Object.entries(before.list)) {
    if (!same(after.list[column], filter)) emit('update:list-filter', { ...filter, values: [] })
  }
  for (const [column, filter] of Object.entries(before.date)) {
    if (!same(after.date[column], filter)) emit('update:date-filter', { ...filter, after: null, before: null })
  }
  for (const [column, filter] of Object.entries(before.id)) {
    if (!same(after.id[column], filter)) emit('update:id-filter', { ...filter, value: null })
  }
  for (const [column, filter] of Object.entries(after.text)) {
    if (!same(before.text[column], filter)) emit('update:text-filter', filter)
  }
  for (const [column, filter] of Object.entries(after.number)) {
    if (!same(before.number[column], filter)) emit('update:number-filter', filter)
  }
  for (const [column, filter] of Object.entries(after.list)) {
    if (!same(before.list[column], filter)) emit('update:list-filter', filter)
  }
  for (const [column, filter] of Object.entries(after.date)) {
    if (!same(before.date[column], filter)) emit('update:date-filter', filter)
  }
  for (const [column, filter] of Object.entries(after.id)) {
    if (!same(before.id[column], filter)) emit('update:id-filter', filter)
  }
  if (!props.localSort && !same(before.sort, after.sort)) emit('update:sort', sortEventPayload(after.sort))
}

function snapshotFilters(): BTableStoredFilters {
  return JSON.parse(JSON.stringify(storedFilters.value))
}

// ============================================
// Column layout: visibility, order, widths
// ============================================

/** Keys of the headers that start hidden (`hidden: true`). */
function defaultHiddenKeys(): string[] {
  return props.headers.filter((h) => h.hidden).map((h) => h.key)
}

/**
 * What the user saved wins over `hidden: true`. `_hidden_defaults` lists the defaults that were in
 * place at that save, so a header made hidden by default later still starts hidden for that user.
 */
function loadHiddenColumns(): Set<string> {
  const defaults = defaultHiddenKeys()
  const saved = readStorage<string[]>(layoutKey(''))
  if (!Array.isArray(saved)) return new Set(defaults)
  const known = readStorage<string[]>(layoutKey('_hidden_defaults'))
  const knownSet = new Set(Array.isArray(known) ? known : [])
  return new Set([...saved, ...defaults.filter((key) => !knownSet.has(key))])
}

function saveHiddenColumns() {
  writeStorage(layoutKey(''), [...hiddenColumns.value])
  writeStorage(layoutKey('_hidden_defaults'), defaultHiddenKeys())
}

/** Saved keys that still exist, followed by any header added since. */
function validOrder(saved: unknown): string[] {
  const validKeys = new Set(props.headers.map((h) => h.key))
  const filtered = Array.isArray(saved) ? saved.filter((k: string) => validKeys.has(k)) : []
  const savedSet = new Set(filtered)
  return [...filtered, ...props.headers.filter((h) => !savedSet.has(h.key)).map((h) => h.key)]
}

function loadColumnOrder() {
  const saved = readStorage<string[]>(layoutKey('_order'))
  if (Array.isArray(saved)) columnOrder.value = validOrder(saved)
}

function saveColumnOrder() {
  writeStorage(layoutKey('_order'), columnOrder.value)
}

// Loaded before the watcher exists, so only a change made by the user is saved.
hiddenColumns.value = loadHiddenColumns()
watch(hiddenColumns, saveHiddenColumns, { deep: true })
watch(columnOrder, saveColumnOrder, { deep: true })

const columnWidths = ref<Record<string, number>>(readStorage<Record<string, number>>(layoutKey('_widths')) ?? {})

function handleColumnWidths(widths: Record<string, number>) {
  columnWidths.value = widths
  if (Object.keys(widths).length) writeStorage(layoutKey('_widths'), widths)
  else removeStorage(layoutKey('_widths'))
  emit('update:column-widths', widths)
}

const visibleHeaders = computed<TableHeader[]>(() => {
  const headerMap = new Map(props.headers.map((h) => [h.key, h]))
  return columnOrder.value
    .filter((key) => !hiddenColumns.value.has(key))
    .map((key) => headerMap.get(key))
    .filter(Boolean) as TableHeader[]
})

watch(
  () => visibleHeaders.value,
  (val) => {
    emit('update:headers', val)
  },
)

function onClickOutside(e: Event) {
  const target = e.target as Node
  if (perPageWrapper.value && !perPageWrapper.value.contains(target)) showPerPageDropdown.value = false
  if (columnsWrapper.value && !columnsWrapper.value.contains(target)) showColumnsDropdown.value = false
  // Deleting a view removes the clicked button from the DOM before this runs.
  const path = typeof (e as MouseEvent).composedPath === 'function' ? (e as MouseEvent).composedPath() : []
  if (viewsWrapper.value && !path.includes(viewsWrapper.value) && !viewsWrapper.value.contains(target)) {
    showViewsDropdown.value = false
  }
}

onMounted(() => {
  columnOrder.value = props.headers.map((h) => h.key)
  loadColumnOrder()
  document.addEventListener('click', onClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', onClickOutside)
})

function setPerPage(val: number) {
  emit('update:per-page', { perPage: val, page: 1 })
  showPerPageDropdown.value = false
}

function prevPage() {
  if (props.page > 1) {
    emit('update:prev-page', props.page - 1)
  }
}

function nextPage() {
  if (props.apiData.next) {
    emit('update:next-page', props.page + 1)
  }
}

function handleReset() {
  // Reset empties the query on the host's side, so the header row and what is stored
  // for the next load have to go with it, or the table would come back filtered by
  // something the user had just cleared.
  clearStoredFilters()
  emit('click:reset')
}

function handleSearch() {
  emit('click:search')
}

function handlePrint() {
  emit('click:print')
}

function handleExcel() {
  if (props.localExport) exportCsv()
  else emit('click:export-to-excel')
}

function toggleColumn(key: string) {
  const updated = new Set(hiddenColumns.value)
  if (updated.has(key)) {
    updated.delete(key)
  } else {
    updated.add(key)
  }
  hiddenColumns.value = updated
}

function onDragStart(event: DragEvent, index: number) {
  dragSourceIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

function onDragOver(event: DragEvent, index: number) {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
  dragOverIndex.value = index
}

function onDrop(event: DragEvent, index: number) {
  event.preventDefault()
  if (dragSourceIndex.value === null || dragSourceIndex.value === index) {
    dragSourceIndex.value = null
    dragOverIndex.value = null
    return
  }
  const newOrder = [...columnOrder.value]
  const [removed] = newOrder.splice(dragSourceIndex.value, 1)
  newOrder.splice(index, 0, removed)
  columnOrder.value = newOrder
  dragSourceIndex.value = null
  dragOverIndex.value = null
}

function onDragEnd() {
  dragSourceIndex.value = null
  dragOverIndex.value = null
}

function resetColumnOrder() {
  columnOrder.value = props.headers.map((h) => h.key)
  hiddenColumns.value = new Set(defaultHiddenKeys())
  if (Object.keys(columnWidths.value).length) handleColumnWidths({})
}

function getRowProps() {
  return {}
}

// The rows BTable shows (after local filter, search and sort): what the export writes.
const currentItems = ref<Array<object>>([])

function handleCurrentItems(items: Array<object>) {
  currentItems.value = items
  emit('update:data', items)
}

function handleExpand(row: object) {
  emit('row:expand', row)
}

function handleUpdateExpanded(arr: Array<object>) {
  emit('update:expanded', arr)
}

// ============================================
// Selection + bulk action bar
// ============================================
// The bulk action bar is hidden for now; the selection state and clearSelection stay wired up.
const BULK_BAR_ENABLED = false

const checkedItems = ref<Array<object>>([])

function handleUpdateChecked(arr: Array<object>) {
  checkedItems.value = arr
  emit('update:checked', arr)
}

// A new page of data brings new row objects: a selection of rows no longer shown is gone.
watch(
  () => props.apiData.results,
  (rows) => {
    if (!checkedItems.value.length) return
    const shown = new Set(rows)
    checkedItems.value = checkedItems.value.filter(
      (item) => shown.has(item) && (item as { is_checked?: boolean }).is_checked,
    )
  },
)

function clearSelection() {
  btableRef.value?.clearChecked()
  checkedItems.value = []
}

function handleRowClick(row: object) {
  emit('click:row', row)
}

function handleRowDblClick(row: object) {
  emit('db-click:row', row)
}

// ============================================
// Local (client-side) filtering
// ============================================
// `props.apiData.results` is typed as object[]; expose a row-shaped view of it so
// the local-filter helpers and ListFilterLocal can index columns by key.
const dataRows = computed(() => props.apiData.results as Array<Record<string, unknown>>)

// Active local filters, keyed by header `key`. Replaced (not mutated) on change
// so the `tableItems` computed re-runs and predicates are recompiled once.
const localFilters = ref<LocalFilterMap>(sanitizeLocalFilters(urlState?.l))

// Items handed to the table: the raw data when local filtering is off, otherwise
// the in-memory data after applying every active local filter.
const tableItems = computed(() => {
  if (!props.localFilter) return props.apiData.results
  return applyLocalFilters(dataRows.value, localFilters.value)
})

function setLocalFilter(key: string, filter: LocalFilterMap[string] | null) {
  const next = { ...localFilters.value }
  if (filter) {
    next[key] = filter
  } else {
    delete next[key]
  }
  localFilters.value = next
}

/** The active local filter of a column, when it is of the given type. */
function localFilterOf<T extends LocalFilter['type']>(key: string, type: T) {
  const filter = localFilters.value[key]
  return filter?.type === type ? (filter as Extract<LocalFilter, { type: T }>) : undefined
}

// A column's `defaultSymbol` is written for the backend (`__icontains`); the local
// text filter takes the short form. Without one, the local filter starts on "contains".
const LOCAL_TEXT_SYMBOLS: Record<string, LocalTextSymbol> = {
  __istartswith: 'sw',
  __iendswith: 'ew',
  __icontains: 'co',
  __iexact: 'ex',
  __not: 'exc',
  __comma_separate: 'cs',
}

function localTextSymbol(symbol?: string): LocalTextSymbol | undefined {
  if (!symbol) return undefined
  return (
    LOCAL_TEXT_SYMBOLS[symbol] ??
    (Object.values(LOCAL_TEXT_SYMBOLS).includes(symbol as LocalTextSymbol) ? (symbol as LocalTextSymbol) : undefined)
  )
}

function applyLocalTextFilter({ key, symbol, value }: { key: string; symbol: LocalTextSymbol; value: string }) {
  setLocalFilter(key, value.trim() ? { type: 'text', symbol, value } : null)
}

function applyLocalNumberFilter({ key, symbol, value }: { key: string; symbol: LocalNumberSymbol; value: string }) {
  setLocalFilter(key, value !== '' ? { type: 'number', symbol, value } : null)
}

// Local mode has no backend lookup to skip, so an id filter is an exact text match.
function applyLocalIdFilter({ column, value }: BTableIdFilter) {
  setLocalFilter(column, value ? { type: 'text', symbol: 'ex', value } : null)
}

function applyLocalListFilter({ key, lookup, values }: { key: string; lookup: LocalListLookup; values: unknown[] }) {
  setLocalFilter(key, values.length ? { type: 'list', lookup, values } : null)
}

function applyLocalDateFilter({ column, after, before }: BTableDateFilter) {
  setLocalFilter(column, after && before ? { type: 'date', after, before } : null)
}

// Each of these stores the very object it emits, so what comes back on the next load
// needs no translating; a cleared filter drops its entry instead of storing a blank.
function applyTextFilter(obj: BTableTextFilter) {
  if (obj.value) storedFilters.value.text[obj.column] = obj
  else delete storedFilters.value.text[obj.column]
  saveStoredFilters()
  emit('update:text-filter', obj)
}
function applyNumberFilter(obj: BTableNumberFilter) {
  if (obj.value !== null && obj.value !== '') storedFilters.value.number[obj.column] = obj
  else delete storedFilters.value.number[obj.column]
  saveStoredFilters()
  emit('update:number-filter', obj)
}
function applyListFilter(obj: BTableListFilter) {
  const column = listBaseColumn(obj.column)
  if (obj.values.length) storedFilters.value.list[column] = obj
  else delete storedFilters.value.list[column]
  saveStoredFilters()
  emit('update:list-filter', obj)
}
function applyDateFilter(obj: BTableDateFilter) {
  if (obj.after && obj.before) storedFilters.value.date[obj.column] = obj
  else delete storedFilters.value.date[obj.column]
  saveStoredFilters()
  emit('update:date-filter', obj)
}
function applyIdFilter(obj: BTableIdFilter) {
  if (obj.value) storedFilters.value.id[obj.column] = obj
  else delete storedFilters.value.id[obj.column]
  saveStoredFilters()
  emit('update:id-filter', obj)
}

// BTable reports every sort change here (local sort included), and additionally
// emits `update:sort` when the backend sorts.
function handleSortState(obj: BTableSort) {
  storedFilters.value.sort = obj?.sortBy?.length
    ? { column: obj.column, direction: obj.direction, sortBy: obj.sortBy }
    : null
  saveStoredFilters()
}
function handleSort(obj: BTableSort) {
  emit('update:sort', obj)
}

// ============================================
// Filtered columns
// ============================================
/**
 * Keys of the columns that have a filter applied, for the toolbar badge: it counts them and
 * lists their names, so a filter restored from localStorage (or the URL) on a revisit is
 * visible at a glance even when its input sits scrolled out of view.
 */
const filteredKeys = computed<Set<string>>(() => {
  if (props.localFilter) return new Set(Object.keys(localFilters.value))
  const keys = new Set<string>()
  const filters = storedFilters.value
  for (const group of [filters.text, filters.number, filters.list, filters.date, filters.id]) {
    for (const column of Object.keys(group)) keys.add(headerByColumn.value.get(column)?.key ?? column)
  }
  return keys
})

const hasActiveFilters = computed(() => filteredKeys.value.size > 0)

/** Titles of the filtered columns, in header order (the toolbar badge lists them on hover). */
const filteredColumnTitles = computed(() =>
  props.headers.filter((header) => filteredKeys.value.has(header.key)).map((header) => header.title || header.key),
)

/** Drops every filter (the sort stays) and tells the host once, via `update:filters`. */
function clearAllFilters() {
  if (props.localFilter) {
    localFilters.value = {}
    filterEpoch.value += 1
    return
  }
  const before = snapshotFilters()
  storedFilters.value = { ...emptyStoredFilters(), sort: storedFilters.value.sort }
  saveStoredFilters()
  filterEpoch.value += 1
  emitFiltersChange('clear-all', before)
}

// ============================================
// Saved views
// ============================================
const viewsStorageKey = computed(() =>
  props.tableHeaderLocalStorageName ? `${props.tableHeaderLocalStorageName}_views` : null,
)

function loadViews(): BTableView[] {
  if (!viewsEnabled.value) return []
  const saved = readStorage<BTableView[]>(viewsStorageKey.value)
  return Array.isArray(saved) ? saved.filter((view) => view && typeof view.name === 'string') : []
}

const views = ref<BTableView[]>(loadViews())
const newViewName = ref('')

function persistViews() {
  writeStorage(viewsStorageKey.value, views.value)
  emit('update:views', views.value)
}

/** Saves how the table looks now; a view with the same name is replaced. */
function saveCurrentView() {
  const name = newViewName.value.trim()
  if (!name) return
  const view: BTableView = JSON.parse(
    JSON.stringify({
      name,
      filters: storedFilters.value,
      local: localFilters.value,
      hidden: [...hiddenColumns.value],
      order: columnOrder.value,
      widths: columnWidths.value,
    }),
  )
  const index = views.value.findIndex((existing) => existing.name === name)
  views.value = index === -1 ? [...views.value, view] : views.value.map((v, i) => (i === index ? view : v))
  newViewName.value = ''
  persistViews()
}

function deleteView(name: string) {
  views.value = views.value.filter((view) => view.name !== name)
  persistViews()
}

function applyView(view: BTableView) {
  showViewsDropdown.value = false

  columnOrder.value = validOrder(view.order)
  const validKeys = new Set(props.headers.map((h) => h.key))
  hiddenColumns.value = new Set((view.hidden ?? []).filter((key) => validKeys.has(key)))
  const widths = Object.fromEntries(Object.entries(view.widths ?? {}).filter(([key]) => validKeys.has(key)))
  if (JSON.stringify(widths) !== JSON.stringify(columnWidths.value)) handleColumnWidths(widths)

  if (props.localFilter) {
    localFilters.value = sanitizeLocalFilters(view.local)
    storedFilters.value = { ...storedFilters.value, sort: sanitizeFilters({ sort: view.filters?.sort }).sort }
    saveStoredFilters()
    filterEpoch.value += 1
    return
  }

  const before = snapshotFilters()
  storedFilters.value = sanitizeFilters(view.filters)
  saveStoredFilters()
  filterEpoch.value += 1
  emitFiltersChange('view', before)
}

// ============================================
// URL sync: keep the URL in step with the state
// ============================================
watch([storedFilters, localFilters, () => props.page, () => props.perPage], writeUrlState, { deep: true })

// ============================================
// Built-in CSV export (localExport)
// ============================================
function exportValue(header: TableHeader, item: object, index: number) {
  if (header.key === 'counter_column') return index + 1
  const value = cellValue(item as Record<string, unknown>, header.key)
  return header.exportFormatter ? header.exportFormatter(value, item) : value
}

/** Downloads `rows` (default: the rows on screen) as CSV, in the columns and order shown. */
function exportCsv(rows: Array<object> = currentItems.value) {
  const columns = pinOrder(visibleHeaders.value).filter((header) => header.exportable !== false)
  const csv = toCsv([
    columns.map((header) => header.title || header.key),
    ...rows.map((item, index) => columns.map((header) => exportValue(header, item, index))),
  ])
  // The user's own calendar day (toISOString would give the UTC one).
  const now = new Date()
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  downloadCsv(props.exportFileName || `${props.title || props.tableHeaderLocalStorageName || 'export'}-${date}`, csv)
}

// ============================================
// Template helpers
// ============================================
type AttrsFn = (header: TableHeader, clip?: boolean) => Record<string, unknown>

/** A header's own `headerProps` merged with what BTable adds (pinning, width, sort, keyboard). */
function withHeaderProps(header: TableHeader, attrs: AttrsFn) {
  return mergeProps((header.headerProps ?? {}) as Record<string, unknown>, attrs(header))
}

function formatNumber(number: number | string, defaultVal = null, showAllDecimalPoints = false) {
  if (number === 0) return 0
  if (!number) return defaultVal

  if (isNaN(Number(number))) return number

  number = Number(number)

  if (showAllDecimalPoints) return number.toLocaleString('en-us', { minimumSignificantDigits: 1 })

  return number.toLocaleString('en-us')
}

defineExpose({
  resetColumnOrder,
  clearAllFilters,
  clearSelection,
  exportCsv,
})
</script>

<style lang="scss" scoped>
.b-dt {
  width: 100%;

  .b-dt__columns-dropdown {
    max-height: 350px;
    overflow-y: auto;
    overflow-x: hidden;
    background-color: transparent;
    backdrop-filter: blur(25px);
  }

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: end;
    padding: 4px 8px;
    gap: 10px;
    border-bottom: 1px solid transparent;

    .b-dt__columns-item {
      user-select: none;
    }

    // same yellow as a filtered column's filter cell (`--b-active-filter-bg-color` in BTable)
    &--light {
      --b-active-filter-bg-color: #ffd32b66;
      color: #505050;

      .b-dt__toolbar-left,
      .b-dt__perpage-btn,
      .b-dt__pager,
      .b-dt__count-badge,
      .b-dt__filtered-list {
        background-color: #f5f5f5;
        border-color: rgba(0, 0, 0, 0.08);
        color: #444;
      }

      .b-dt__perpage-btn:hover:not(:disabled),
      .b-dt__pager-btn:hover:not(:disabled),
      .b-dt__tool-btn:hover {
        background-color: rgba(0, 0, 0, 0.06);
      }

      .b-dt__perpage-dropdown,
      .b-dt__columns-dropdown {
        border-color: rgba(0, 0, 0, 0.07);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .b-dt__perpage-option:hover,
      .b-dt__columns-item:hover {
        background-color: rgba(0, 0, 0, 0.05);
      }
    }

    &--dark {
      --b-active-filter-bg-color: #ffbe2e4f;
      color: #fff;

      .b-dt__toolbar-left,
      .b-dt__perpage-btn,
      .b-dt__pager,
      .b-dt__count-badge,
      .b-dt__filtered-list {
        background-color: rgba(45, 45, 45, 1);
        border-color: rgba(255, 255, 255, 0.08);
        color: #ddd;
      }

      .b-dt__perpage-btn:hover:not(:disabled),
      .b-dt__pager-btn:hover:not(:disabled),
      .b-dt__tool-btn:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }

      .b-dt__perpage-dropdown,
      .b-dt__columns-dropdown {
        border-color: rgba(255, 255, 255, 0.07);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        color: #ddd;
      }

      .b-dt__perpage-option:hover,
      .b-dt__columns-item:hover {
        background-color: rgba(255, 255, 255, 0.08);
      }

      .b-dt__reorder-footer {
        border-top-color: rgba(255, 255, 255, 0.1);
      }

      .b-dt__reorder-reset-btn {
        border-color: rgba(255, 255, 255, 0.2);

        &:hover {
          background-color: rgba(255, 255, 255, 0.08);
        }
      }
    }
  }

  &__toolbar-slot {
    width: 100%;
  }

  // toolbar tooltips: the native `title` tooltip waits about a second (the browser decides, it can't be
  // changed), so these are drawn in CSS and show after 750ms
  [data-tooltip] {
    position: relative;

    &::after {
      content: attr(data-tooltip);
      position: absolute;
      top: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      z-index: 30;
      padding: 4px 8px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 6px;
      font-size: 12px;
      font-weight: 400;
      line-height: 1.3;
      white-space: nowrap;
      color: #fff;
      background-color: rgba(33, 33, 33, 0.94);
      pointer-events: none;
      opacity: 0;
      visibility: hidden;
      transition:
        opacity 0.12s,
        visibility 0.12s;
    }

    &:hover::after {
      opacity: 1;
      visibility: visible;
      transition-delay: 750ms;
    }

    // a button whose dropdown is open doesn't cover it with its tooltip
    &[aria-expanded='true']::after {
      display: none;
    }
  }

  // near the toolbar's end edge: anchor the tooltip to the button's end so it stays on screen
  [data-tooltip-align='end']::after {
    left: auto;
    right: auto;
    inset-inline-end: 0;
    transform: none;
  }

  &__toolbar-right {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  // left actions grouped in a single rounded pill with segment dividers
  &__toolbar-left {
    display: inline-flex;
    align-items: center;
    align-self: center;
    height: 30px;
    box-sizing: border-box;
    border: 1px solid;
    border-radius: 160px;
    gap: 8px;
    padding: 1px 3px;
  }

  &__tool-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    color: inherit;
    transition: background-color 0.12s;
  }

  &__spinner {
    animation: b-dt__spin 0.8s linear infinite;
  }

  @keyframes b-dt__spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  &__columns {
    position: relative;
  }

  &__columns-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    inset-inline-start: 0;
    z-index: 1000;
    min-width: 180px;
    margin: 0;
    border: 1px solid;
    border-radius: 16px;
  }

  &__col-panel {
    max-height: 300px;
    overflow-y: auto;
    overflow-x: hidden;
    margin: 0;
    padding: 4px 0;
    list-style: none;
  }

  &__reorder-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__reorder-item {
    cursor: grab;

    &:active {
      cursor: grabbing;
    }

    &--dragging {
      opacity: 0.4;
    }

    &--dragover {
      border-top: 2px solid #2196f3;
    }
  }

  &__reorder-handle {
    display: inline-flex;
    align-items: center;
    margin-inline-end: 0px;
    opacity: 0.4;
    flex-shrink: 0;
  }

  &__reorder-footer {
    padding: 6px 12px;
    border-top: 1px solid rgba(0, 0, 0, 0.08);
  }

  &__reorder-reset-btn {
    width: 100%;
    padding: 4px 0;
    font-size: 12px;
    background: transparent;
    border: 1px solid rgba(0, 0, 0, 0.18);
    border-radius: 16px;
    cursor: pointer;
    color: inherit;
    transition: background-color 0.12s;

    &:hover {
      background-color: rgba(0, 0, 0, 0.05);
    }
  }

  &__columns-item {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 8px;
    margin: 0px 6px;
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.1s;

    &:hover {
      border-radius: 8px;
    }
  }

  &__columns-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    flex-shrink: 0;
    color: #2196f3;
  }

  &__perpage {
    position: relative;
  }

  &__perpage-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 30px;
    box-sizing: border-box;
    padding: 0 10px;
    border: 1px solid;
    border-radius: 16px;
    cursor: pointer;
    font-size: 13px;
    transition: background-color 0.12s;
  }

  &__perpage-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    inset-inline-start: 0;
    z-index: 1000;
    min-width: 70px;
    margin: 0;
    padding: 4px 4px;
    list-style: none;
    border: 1px solid;
    border-radius: 16px;
    background-color: transparent;
    backdrop-filter: blur(25px);
  }

  &__perpage-option {
    padding: 6px 0px;
    font-size: 13px;
    cursor: pointer;
    transition: background-color 0.1s;
    border-radius: 8px;
    text-align: center;

    &--active {
      color: #2196f3;
      font-weight: 500;
    }
  }

  // total records shown in a circular badge (grows to a pill for long numbers)
  // ---- filtered columns badge + hover list
  &__filtered {
    position: relative;
    border-radius: 999px;
    outline: none;

    &:hover .b-dt__filtered-list,
    &:focus-visible .b-dt__filtered-list {
      display: block;
    }

    &:focus-visible .b-dt__filtered-badge {
      box-shadow: 0 0 0 2px #ffbe2e;
    }
  }

  &__filtered-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 30px;
    padding: 0 10px;
    font-size: 13px;
    font-weight: 600;
    color: inherit;
    background-color: var(--b-active-filter-bg-color);
    border: 1px solid #ffbe2e80;
    border-radius: 999px;
    box-sizing: border-box;
    cursor: default;
  }

  &__filtered-list {
    display: none;
    position: absolute;
    top: calc(100% + 6px);
    inset-inline-start: 0;
    z-index: 20;
    min-width: 160px;
    max-width: 280px;
    padding: 6px 0;
    border: 1px solid;
    border-radius: 8px;
    font-size: 13px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      padding: 4px 12px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  &__filtered-title {
    padding: 2px 12px 6px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    opacity: 0.6;
  }

  &__count-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 30px;
    height: 30px;
    padding: 0 9px;
    border: 1px solid;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
    box-sizing: border-box;
  }

  // unified segmented pill: prev | page / pageCount | next
  &__pager {
    display: inline-flex;
    align-items: center;
    height: 30px;
    box-sizing: border-box;
    gap: 2px;
    border: 1px solid;
    border-radius: 160px;
    padding: 1px 3px;
  }

  &__pager-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    color: inherit;
    transition: background-color 0.12s;

    &:disabled {
      opacity: 0.35;
      cursor: default;
    }
  }

  // prev / next chevrons point the way the pages run
  &[dir='rtl'] &__pager-btn svg {
    transform: scaleX(-1);
  }

  &__pager-info {
    display: inline-flex;
    align-items: center;
    height: 26px;
    padding: 0 8px;
    font-size: 13px;
    white-space: nowrap;
  }

  &__btn-disabled {
    pointer-events: none;
    opacity: 0.6;
  }
  &__filter-cell {
    height: 30px !important;
  }

  // ---- saved views panel (shares the column dropdown's look)
  &__views {
    min-width: 220px;
  }

  &__views-empty {
    padding: 8px 14px;
    font-size: 12px;
    opacity: 0.65;
  }

  &__view-item {
    justify-content: space-between;
    gap: 8px;
    border-radius: 8px;
  }

  &__view-name {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__view-delete {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    padding: 0;
    color: inherit;
    background: transparent;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    opacity: 0.5;

    &:hover {
      opacity: 1;
      background-color: rgba(127, 127, 127, 0.18);
    }
  }

  &__views-form {
    display: flex;
    gap: 6px;
    padding: 6px 10px 8px;
    border-top: 1px solid rgba(127, 127, 127, 0.2);
  }

  &__views-input {
    flex: 1;
    min-width: 0;
    height: 26px;
    padding: 0 10px;
    font: inherit;
    font-size: 12px;
    color: inherit;
    background: transparent;
    border: 1px solid rgba(127, 127, 127, 0.35);
    border-radius: 13px;
    outline: none;

    &:focus {
      border-color: #2196f3;
    }
  }

  &__views-save {
    width: auto;
    padding: 0 12px;

    &:disabled {
      opacity: 0.4;
      cursor: default;
    }
  }

  // ---- bulk action bar
  &__bulk {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 40px;
    padding: 4px 12px;
    font-size: 13px;

    &--light {
      background-color: #e8f0fe;
      color: #174ea6;
    }

    &--dark {
      background-color: rgba(138, 180, 248, 0.16);
      color: #d2e3fc;
    }
  }

  &__bulk-count {
    font-weight: 600;
    white-space: nowrap;
  }

  &__bulk-actions {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  &__bulk-clear {
    padding: 4px 10px;
    font-size: 12px;
    color: inherit;
    background: transparent;
    border: 1px solid currentColor;
    border-radius: 14px;
    cursor: pointer;
    opacity: 0.85;
    white-space: nowrap;

    &:hover {
      opacity: 1;
    }
  }
}

.active-filter {
  background-color: var(--b-active-filter-bg-color) !important;
}
</style>
