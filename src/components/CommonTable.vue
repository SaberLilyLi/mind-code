<template>
  <el-table v-bind="$attrs" class="common-table" v-loading="loading">
    <template v-if="columns.length > 0">
      <el-table-column
        v-for="col in columns"
        :key="col.key || col.prop || col.label"
        :type="col.type"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :min-width="col.minWidth"
        :fixed="col.fixed"
        :align="col.align"
        :show-overflow-tooltip="col.showOverflowTooltip"
      >
        <template #default="scope">
          <template v-if="col.actions && col.actions.length > 0">
            <div class="common-table__actions">
              <el-button
                v-for="action in col.actions"
                :key="action.key"
                text
                :type="action.type || 'primary'"
                @click="onRowAction(action.key, scope.row)"
              >
                {{ action.label }}
              </el-button>
            </div>
          </template>
          <template v-else-if="col.formatter">
            {{ col.formatter(scope.row, scope.$index) }}
          </template>
          <template v-else>
            {{ scope.row[col.prop || ''] }}
          </template>
        </template>
      </el-table-column>
    </template>
    <slot v-else />
  </el-table>
</template>

<script setup lang="ts">
defineOptions({
  name: 'CommonTable',
  inheritAttrs: false,
})

export interface CommonTableAction {
  key: string
  label: string
  type?: '' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
}

export interface CommonTableColumn {
  key?: string
  type?: 'selection' | 'index' | 'expand'
  prop?: string
  label?: string
  width?: number | string
  minWidth?: number | string
  fixed?: true | 'left' | 'right'
  align?: 'left' | 'center' | 'right'
  showOverflowTooltip?: boolean
  formatter?: (row: Record<string, unknown>, index: number) => string | number
  actions?: CommonTableAction[]
}

withDefaults(
  defineProps<{
    loading?: boolean
    columns?: CommonTableColumn[]
  }>(),
  {
    loading: false,
    columns: () => [],
  },
)

const emit = defineEmits<{
  'row-action': [actionKey: string, row: Record<string, unknown>]
}>()

function onRowAction(actionKey: string, row: Record<string, unknown>) {
  emit('row-action', actionKey, row)
}
</script>

<style scoped>
.common-table {
  width: 100%;
}

.common-table__actions {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  white-space: nowrap;
  gap: 6px;
}

.common-table__actions :deep(.el-button + .el-button) {
  margin-left: 0;
}
</style>
