<template>
  <div class="common-pages" :class="rootClassAttr" :style="rootStyleAttr">
    <header class="common-pages__header">
      <slot name="title">
        <h1 v-if="title" class="common-pages__title">
          <span class="common-pages__title-icon">
            <slot name="titleIcon">
              <span class="common-pages__default-icon" aria-hidden="true" />
            </slot>
          </span>
          <span>{{ title }}</span>
        </h1>
      </slot>
    </header>

    <section v-if="$slots.query || hasConfigQuery || showQueryActions" class="common-pages__query-section">
      <template v-if="$slots.query || hasConfigQuery">
        <div v-if="showQueryTopBar" class="common-pages__query-head">
          <div class="common-pages__query-head-title">
            <slot name="queryTitle">
              <span v-if="queryTitle">{{ queryTitle }}</span>
            </slot>
          </div>
        </div>
        <el-form
          label-position="top"
          class="common-pages__query-form"
          v-bind="queryFormProps"
          :label-width="queryLabelWidth"
          @submit.prevent
        >
          <div
            class="common-pages__query-scroll"
            :class="{
              'is-collapsed': showQueryToggle && queryCollapsible && !queryUnfolded,
              'is-plain': !showQueryToggle || !queryCollapsible,
            }"
            :style="effectiveQueryScrollStyle"
          >
            <div ref="queryInnerRef" class="common-pages__query-inner">
              <template v-if="hasConfigQuery">
                <el-row :gutter="queryRowGutter">
                  <el-col
                    v-for="item in queryItems"
                    :key="item.field"
                    :span="item.span || queryColSpan"
                  >
                    <el-form-item :label="item.label">
                      <el-input
                        v-if="item.type === 'input'"
                        :model-value="getQueryValue(item.field)"
                        :placeholder="item.placeholder"
                        clearable
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      />

                      <el-select
                        v-else-if="item.type === 'select'"
                        :model-value="getQueryValue(item.field)"
                        :placeholder="item.placeholder"
                        :multiple="item.multiple ?? true"
                        :filterable="true"
                        :remote="item.remote ?? false"
                        :remote-method="getQueryRemoteMethod(item)"
                        :loading="queryRemoteLoading[item.field]"
                        clearable
                        collapse-tags
                        collapse-tags-tooltip
                        style="width: 100%"
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      >
                        <el-option
                          v-for="opt in (queryRemoteOptions[item.field] || item.options || [])"
                          :key="String(opt.value)"
                          :label="opt.label"
                          :value="opt.value"
                        />
                      </el-select>

                      <el-time-picker
                        v-else-if="item.type === 'time-picker'"
                        :model-value="getQueryValue(item.field)"
                        :placeholder="item.placeholder"
                        value-format="HH:mm:ss"
                        format="HH:mm:ss"
                        clearable
                        style="width: 100%"
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      />

                      <el-time-select
                        v-else-if="item.type === 'time-select'"
                        :model-value="getQueryValue(item.field)"
                        :placeholder="item.placeholder"
                        start="08:00"
                        step="00:30"
                        end="20:00"
                        clearable
                        style="width: 100%"
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      />

                      <el-date-picker
                        v-else-if="item.type === 'date-picker' || item.type === 'date-picker-pane'"
                        :model-value="getQueryValue(item.field)"
                        type="date"
                        value-format="YYYY-MM-DD"
                        :placeholder="item.placeholder"
                        clearable
                        style="width: 100%"
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      />

                      <el-date-picker
                        v-else-if="item.type === 'datetime-picker'"
                        :model-value="getQueryValue(item.field)"
                        type="datetime"
                        value-format="YYYY-MM-DD HH:mm:ss"
                        :placeholder="item.placeholder"
                        clearable
                        style="width: 100%"
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      />

                      <el-date-picker
                        v-else-if="item.type === 'daterange'"
                        :model-value="getQueryValue(item.field)"
                        type="daterange"
                        value-format="YYYY-MM-DD"
                        range-separator="至"
                        start-placeholder="开始日期"
                        end-placeholder="结束日期"
                        clearable
                        style="width: 100%"
                        v-bind="item.componentProps"
                        @update:model-value="setQueryFieldValue(item.field, $event)"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <slot v-else name="query" :col-span="queryColSpan" :gutter="queryRowGutter" />
            </div>
          </div>
        </el-form>
      </template>

      <div
        v-if="showQueryActions || (queryCollapsible && showQueryToggle)"
        class="common-pages__query-actions"
        :class="{ 'common-pages__query-actions--separated': !!$slots.query }"
      >
        <div class="common-pages__query-actions-left">
          <el-button
            v-if="queryCollapsible && showQueryToggle"
            class="common-pages__query-toggle"
            text
            type="primary"
            @click="queryUnfolded = !queryUnfolded"
          >
            {{ queryUnfolded ? '收起' : '展开' }}
          </el-button>
        </div>
        <div class="common-pages__query-actions-right">
          <slot name="queryActions">
            <el-button :size="actionSize" @click="onReset">重置</el-button>
            <el-button :size="actionSize" type="primary" @click="onSearch">查询</el-button>
          </slot>
        </div>
      </div>
    </section>

    <section v-if="showToolbar" class="common-pages__toolbar">
      <div class="common-pages__toolbar-left">
        <slot name="listTitle">
          <span v-if="listTitle" class="common-pages__list-title">
            <span class="common-pages__list-title-icon">
              <slot name="listTitleIcon">
                <span class="common-pages__default-icon" aria-hidden="true" />
              </slot>
            </span>
            <span>{{ listTitle }}</span>
          </span>
        </slot>
      </div>
      <div class="common-pages__toolbar-right">
        <slot name="toolbarActions" />
      </div>
    </section>

    <div class="common-pages__table-wrap">
      <CommonTable
        v-bind="tableAttrs"
        class="common-pages__table"
        :loading="loading"
        :columns="tableColumns"
        @row-action="onRowAction"
      >
        <slot />
      </CommonTable>
    </div>

    <div v-if="showPagination" class="common-pages__pagination">
      <slot name="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :disabled="paginationDisabled"
          :page-sizes="pageSizes"
          :layout="paginationLayout"
          :background="paginationBackground"
          :hide-on-single-page="hideOnSinglePage"
          :total="total"
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
        />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useSlots, watch } from 'vue'
import type { ClassValue, StyleValue } from 'vue'
import CommonTable from '@/components/CommonTable.vue'
import type { CommonTableColumn } from '@/components/CommonTable.vue'

defineOptions({ name: 'CommonPages', inheritAttrs: false })

export interface CommonPageSelectOption {
  label: string
  value: string | number | boolean
}

export interface CommonPageQueryItem {
  field: string
  label: string
  type:
    | 'input'
    | 'select'
    | 'time-picker'
    | 'time-select'
    | 'date-picker'
    | 'datetime-picker'
    | 'date-picker-pane'
    | 'daterange'
  placeholder?: string
  span?: number
  multiple?: boolean
  remote?: boolean
  options?: CommonPageSelectOption[]
  componentProps?: Record<string, unknown>
}

const attrs = useAttrs()
const slots = useSlots()
const rootClassAttr = computed(() => attrs.class as ClassValue)
const rootStyleAttr = computed(() => attrs.style as StyleValue)

const props = withDefaults(
  defineProps<{
    title?: string
    listTitle?: string
    loading?: boolean
    showToolbar?: boolean
    showQueryActions?: boolean
    queryTitle?: string
    queryCollapsible?: boolean
    queryExpandedRows?: number
    queryCollapsedRows?: number
    queryRowHeightPx?: number
    queryMaxColsPerRow?: number
    queryRowGutter?: number
    queryLabelWidth?: string | number
    queryItems?: CommonPageQueryItem[]
    queryModel?: Record<string, unknown>
    queryRemoteMethod?: (field: string, keyword: string) => Promise<CommonPageSelectOption[]>
    queryFormProps?: Record<string, unknown>
    tableColumns?: CommonTableColumn[]
    actionSize?: '' | 'default' | 'small' | 'large'
    showPagination?: boolean
    total?: number
    pageSizes?: number[]
    paginationLayout?: string
    paginationBackground?: boolean
    hideOnSinglePage?: boolean
    paginationDisabled?: boolean
  }>(),
  {
    showToolbar: true,
    showQueryActions: true,
    queryTitle: '',
    queryCollapsible: true,
    queryExpandedRows: 3,
    queryCollapsedRows: 1,
    queryRowHeightPx: 56,
    queryMaxColsPerRow: 6,
    queryRowGutter: 16,
    queryLabelWidth: '88px',
    queryItems: () => [],
    queryModel: () => ({}),
    queryFormProps: () => ({}),
    tableColumns: () => [],
    actionSize: 'default',
    showPagination: true,
    total: 0,
    pageSizes: () => [10, 20, 50, 100],
    paginationLayout: 'total, sizes, prev, pager, next, jumper',
    paginationBackground: false,
    hideOnSinglePage: false,
    paginationDisabled: false,
  },
)

const currentPage = defineModel<number>('currentPage', { default: 1 })
const pageSize = defineModel<number>('pageSize', { default: 10 })
const queryRemoteOptions = ref<Record<string, CommonPageSelectOption[]>>({})
const queryRemoteLoading = ref<Record<string, boolean>>({})

const queryUnfolded = ref(true)
const queryInnerRef = ref<HTMLElement | null>(null)
const showQueryToggle = ref(false)
const collapsedMaxHeight = ref<number>(0)
const expandedMaxHeight = ref<number>(0)
let queryResizeObserver: ResizeObserver | null = null

const queryColSpan = computed(() => {
  const n = Math.max(1, Math.min(24, props.queryMaxColsPerRow))
  return Math.max(1, Math.floor(24 / n))
})
const hasConfigQuery = computed(() => (props.queryItems?.length || 0) > 0)
const queryModelRef = computed(() => {
  if (props.queryModel && Object.keys(props.queryModel).length > 0) return props.queryModel
  const formModel = (props.queryFormProps as Record<string, unknown>)?.model
  return (formModel as Record<string, unknown>) || {}
})

const showQueryTopBar = computed(() => {
  if (slots.queryTitle) return true
  if (props.queryTitle) return true
  return false
})

function measureQueryOverflow() {
  const el = queryInnerRef.value
  if (!el) return
  const colNodes = Array.from(el.querySelectorAll('.el-col')) as HTMLElement[]
  if (colNodes.length === 0) return

  const rect = el.getBoundingClientRect()
  const tops = colNodes.map((n) => Math.round(n.getBoundingClientRect().top - rect.top))
  const bottoms = colNodes.map((n) => Math.round(n.getBoundingClientRect().bottom - rect.top))
  const rowTopList = [...new Set(tops)].sort((a, b) => a - b)
  const rowBottomList = rowTopList.map((top) => {
    const sameRowBottoms = bottoms.filter((_, idx) => tops[idx] === top)
    return Math.max(...sameRowBottoms)
  })

  collapsedMaxHeight.value =
    rowBottomList[Math.max(0, props.queryCollapsedRows - 1)] ??
    rowBottomList[0] ??
    props.queryRowHeightPx
  expandedMaxHeight.value =
    rowBottomList[Math.max(0, props.queryExpandedRows - 1)] ??
    rowBottomList[rowBottomList.length - 1] ??
    props.queryExpandedRows * props.queryRowHeightPx

  const overflow = rowTopList.length > props.queryExpandedRows
  showQueryToggle.value = overflow
  if (!overflow) queryUnfolded.value = true
}

function bindQueryResizeObserver() {
  queryResizeObserver?.disconnect()
  queryResizeObserver = null
  if (!queryInnerRef.value || typeof ResizeObserver === 'undefined') return
  queryResizeObserver = new ResizeObserver(() => measureQueryOverflow())
  queryResizeObserver.observe(queryInnerRef.value)
}

function getQueryValue(field: string) {
  return queryModelRef.value[field]
}

function setQueryValue(field: string, value: unknown) {
  queryModelRef.value[field] = value
}

function setQueryFieldValue(field: string, value: unknown) {
  setQueryValue(field, value)
}

async function onQueryRemoteSearch(item: CommonPageQueryItem, keyword: string) {
  if (!item.remote || !props.queryRemoteMethod) return
  const key = item.field
  queryRemoteLoading.value[key] = true
  try {
    queryRemoteOptions.value[key] = await props.queryRemoteMethod(key, keyword || '')
  } finally {
    queryRemoteLoading.value[key] = false
  }
}

function getQueryRemoteMethod(item: CommonPageQueryItem) {
  return (keyword: string) => onQueryRemoteSearch(item, keyword)
}

const effectiveQueryScrollStyle = computed(() => {
  if (!showQueryToggle.value || !props.queryCollapsible) return {}
  const h = queryUnfolded.value ? expandedMaxHeight.value : collapsedMaxHeight.value
  return { maxHeight: `${Math.max(h, 1)}px` }
})

const tableAttrs = computed(() => {
  const { class: _c, style: _s, ...rest } = attrs as Record<string, unknown>
  const out = { ...rest } as Record<string, unknown>
  if (out.height === undefined && out.maxHeight === undefined) out.height = '100%'
  return out
})

onMounted(() => {
  nextTick(() => {
    measureQueryOverflow()
    bindQueryResizeObserver()
  })
  ;(props.queryItems || []).forEach((item) => {
    if (item.type === 'select') {
      queryRemoteOptions.value[item.field] = item.options || []
      queryRemoteLoading.value[item.field] = false
    }
  })
})

onBeforeUnmount(() => {
  queryResizeObserver?.disconnect()
  queryResizeObserver = null
})

watch(
  () => [props.queryExpandedRows, props.queryCollapsedRows, props.queryRowHeightPx],
  () => nextTick(() => measureQueryOverflow()),
)

const emit = defineEmits<{
  search: []
  reset: []
  'current-change': [page: number]
  'size-change': [size: number]
  'row-action': [actionKey: string, row: Record<string, unknown>]
}>()

function onSearch() {
  emit('search')
}
function onReset() {
  emit('reset')
}
function onCurrentChange(page: number) {
  emit('current-change', page)
}
function onSizeChange(size: number) {
  emit('size-change', size)
}
function onRowAction(actionKey: string, row: Record<string, unknown>) {
  emit('row-action', actionKey, row)
}
</script>

<style scoped>
.common-pages {
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  padding: 16px;
  background-color: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-lighter);
  overflow: hidden;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
}
.common-pages__header,
.common-pages__query-section,
.common-pages__toolbar,
.common-pages__pagination {
  flex: 0 0 auto;
}
.common-pages__title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0;
}
.common-pages__title-icon,
.common-pages__list-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
}
.common-pages__default-icon {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: var(--el-color-primary);
}
.common-pages__query-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}
.common-pages__query-head-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.common-pages__query-form {
  margin: 0;
}
.common-pages__query-form :deep(.el-form-item) {
  margin-bottom: 12px;
}
.common-pages__query-scroll {
  overflow-x: hidden;
  overflow-y: auto;
  padding-right: 4px;
}
.common-pages__query-scroll.is-collapsed {
  overflow: hidden;
}
.common-pages__query-scroll.is-plain {
  overflow: visible;
}
.common-pages__query-inner {
  min-width: 0;
}
.common-pages__query-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.common-pages__query-actions-left {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.common-pages__query-actions-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: nowrap;
  white-space: nowrap;
}
.common-pages__query-actions--separated {
  margin-top: 4px;
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color-lighter);
}
.common-pages__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: nowrap;
}
.common-pages__toolbar-left {
  min-width: 0;
  flex: 1 1 auto;
}
.common-pages__list-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  min-width: 0;
  max-width: 100%;
}
.common-pages__list-title > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.common-pages__toolbar-right {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
  white-space: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
}
.common-pages__table-wrap {
  flex: 1 1 auto;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.common-pages__table {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  --el-table-bg-color: var(--el-fill-color-blank);
  --el-table-header-bg-color: var(--el-fill-color-light);
  background-color: var(--el-fill-color-blank);
}
.common-pages__pagination {
  display: flex;
  justify-content: flex-end;
}
</style>
