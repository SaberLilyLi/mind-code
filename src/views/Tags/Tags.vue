<template>
  <div class="tags-page">
    <div class="tags-header">
      <div class="title-block">
        <h1>标签管理</h1>
        <p class="subtitle">为文档和笔记构建统一的标签体系</p>
      </div>
      <el-button type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon>
        新建标签
      </el-button>
    </div>

    <el-table
      :data="tags"
      border
      class="tags-table"
      :header-cell-style="{ background: 'var(--color-background-soft)' }"
    >
      <el-table-column prop="name" label="名称" min-width="180" />
      <el-table-column label="颜色" width="140">
        <template #default="scope">
          <div class="color-cell">
            <span class="color-block" :style="{ backgroundColor: scope.row.color || '#409eff' }" />
            <span>{{ scope.row.color || '#409eff' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="usage_count" label="使用次数" width="110" />
      <el-table-column label="类型" width="120">
        <template #default="scope">
          <el-tag size="small" :type="scope.row.is_global ? 'success' : 'info'">
            {{ scope.row.is_global ? '系统' : '个人' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="180">
        <template #default="scope">
          {{ formatDate(scope.row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="scope">
          <el-button size="small" text type="primary" @click.stop="editTag(scope.row)">编辑</el-button>
          <el-button size="small" text type="danger" @click.stop="confirmDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && !tags.length" description="还没有创建任何标签" />

    <el-dialog v-model="editorVisible" :title="editingTag ? '编辑标签' : '新建标签'" width="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name" placeholder="请输入标签名称" />
        </el-form-item>
        <el-form-item label="颜色">
          <el-color-picker v-model="form.color" show-alpha />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editorVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="submitTag">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getTags, createTag, updateTag, deleteTag } from '@/api/tag'
import type { Tag } from '@/api/types/api'

const tags = ref<Tag[]>([])
const loading = ref(false)
const saving = ref(false)
const editorVisible = ref(false)
const editingTag = ref<Tag | null>(null)

const form = ref<{ name: string; color: string }>({
  name: '',
  color: '#409eff',
})

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const loadTags = async () => {
  loading.value = true
  try {
    const res = await getTags()
    tags.value = res.tags
  } catch (e) {
    ElMessage.error('加载标签失败')
    console.error(e)
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.value = {
    name: '',
    color: '#409eff',
  }
}

const openCreate = () => {
  editingTag.value = null
  resetForm()
  editorVisible.value = true
}

const editTag = (tag: Tag) => {
  editingTag.value = tag
  form.value = {
    name: tag.name,
    color: tag.color || '#409eff',
  }
  editorVisible.value = true
}

const submitTag = async () => {
  if (!form.value.name.trim()) {
    ElMessage.warning('标签名称不能为空')
    return
  }
  saving.value = true
  try {
    if (editingTag.value && editingTag.value._id) {
      await updateTag(editingTag.value._id, {
        name: form.value.name,
        color: form.value.color,
      })
      ElMessage.success('标签已更新')
    } else {
      await createTag({
        name: form.value.name,
        color: form.value.color,
      })
      ElMessage.success('标签已创建')
    }
    editorVisible.value = false
    await loadTags()
  } catch (e) {
    ElMessage.error('保存标签失败')
    console.error(e)
  } finally {
    saving.value = false
  }
}

const confirmDelete = async (tag: Tag) => {
  try {
    await ElMessageBox.confirm(`确定要删除标签「${tag.name}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
    await deleteTag(tag._id)
    ElMessage.success('标签已删除')
    await loadTags()
  } catch (e) {
    // 用户取消不需要提示
  }
}

onMounted(() => {
  loadTags()
})
</script>

<style scoped>
.tags-page {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tags-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-block h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
}

.subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--vt-c-text-light-2);
}

.tags-table {
  background: var(--color-background);
}

.color-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-block {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid var(--color-border);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

