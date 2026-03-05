<template>
  <div class="notes-page">
    <div class="notes-header">
      <div class="title-block">
        <h1>智能笔记</h1>
        <p class="subtitle">快速记录、分类和管理你的个人知识碎片</p>
      </div>
      <div class="actions">
        <el-select v-model="filterPriority" placeholder="按优先级筛选" clearable class="priority-filter">
          <el-option label="高优先级" value="high" />
          <el-option label="中优先级" value="medium" />
          <el-option label="低优先级" value="low" />
        </el-select>
        <el-button type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>
          新建笔记
        </el-button>
      </div>
    </div>

    <el-table
      :data="filteredNotes"
      border
      class="notes-table"
      @row-dblclick="editNote"
      :header-cell-style="{ background: 'var(--color-background-soft)' }"
    >
      <el-table-column prop="title" label="标题" min-width="220" />
      <el-table-column label="标签" min-width="200">
        <template #default="scope">
          <el-tag
            v-for="tag in scope.row.tags"
            :key="tag"
            size="small"
            type="info"
            style="margin-right: 4px; margin-bottom: 4px"
          >
            {{ tag }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="priority" label="优先级" width="110">
        <template #default="scope">
          <el-tag :type="priorityTagType(scope.row.priority)" size="small">
            {{ priorityLabel(scope.row.priority) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="category" label="分类" width="140" />
      <el-table-column label="最后更新时间" width="180">
        <template #default="scope">
          {{ formatDate(scope.row.updated_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="scope">
          <el-button size="small" text type="primary" @click.stop="editNote(scope.row)">编辑</el-button>
          <el-button size="small" text type="danger" @click.stop="confirmDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && !notes.length" description="暂时还没有笔记，点击右上角创建一条吧" />

    <el-drawer
      v-model="editorVisible"
      :title="editingNote && editingNote._id ? '编辑笔记' : '新建笔记'"
      size="40%"
    >
      <el-form :model="form" label-width="80px" class="note-form">
        <el-form-item label="标题">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="内容">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="10"
            placeholder="支持 Markdown 语法"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.category" placeholder="如：前端/后端/算法" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select
            v-model="form.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入标签"
            style="width: 100%"
          >
            <el-option
              v-for="tag in allTagNames"
              :key="tag"
              :label="tag"
              :value="tag"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-radio-group v-model="form.priority">
            <el-radio-button label="high">高</el-radio-button>
            <el-radio-button label="medium">中</el-radio-button>
            <el-radio-button label="low">低</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="editorVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="submitNote">保存</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getNotes, createNote, updateNote, deleteNote } from '@/api/note'
import { getTags } from '@/api/tag'
import type { Note } from '@/api/types/api'

type Priority = 'low' | 'medium' | 'high'

const notes = ref<Note[]>([])
const loading = ref(false)
const saving = ref(false)
const editorVisible = ref(false)
const editingNote = ref<Note | null>(null)
const filterPriority = ref<Priority | ''>('')
const allTagNames = ref<string[]>([])

const form = ref<{
  title: string
  content: string
  category: string
  tags: string[]
  priority: Priority
}>({
  title: '',
  content: '',
  category: '',
  tags: [],
  priority: 'medium',
})

const filteredNotes = computed(() => {
  if (!filterPriority.value) return notes.value
  return notes.value.filter((n) => n.priority === filterPriority.value)
})

const priorityLabel = (p: Priority) => {
  if (p === 'high') return '高'
  if (p === 'medium') return '中'
  return '低'
}

const priorityTagType = (p: Priority) => {
  if (p === 'high') return 'danger'
  if (p === 'medium') return 'warning'
  return 'success'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const loadNotes = async () => {
  loading.value = true
  try {
    const res = await getNotes({ limit: 500 })
    notes.value = res.notes
  } catch (e) {
    ElMessage.error('加载笔记失败')
    console.error(e)
  } finally {
    loading.value = false
  }
}

const loadTags = async () => {
  try {
    const res = await getTags()
    allTagNames.value = res.tags.map((t) => t.name)
  } catch (e) {
    console.error(e)
  }
}

const resetForm = () => {
  form.value = {
    title: '',
    content: '',
    category: '',
    tags: [],
    priority: 'medium',
  }
}

const openCreate = () => {
  editingNote.value = null
  resetForm()
  editorVisible.value = true
}

const editNote = (note: Note) => {
  editingNote.value = note
  form.value = {
    title: note.title,
    content: note.content,
    category: note.category,
    tags: note.tags || [],
    priority: note.priority || 'medium',
  }
  editorVisible.value = true
}

const submitNote = async () => {
  if (!form.value.title.trim()) {
    ElMessage.warning('标题不能为空')
    return
  }
  saving.value = true
  try {
    if (editingNote.value && editingNote.value._id) {
      await updateNote(editingNote.value._id, {
        ...form.value,
        content_type: editingNote.value.content_type,
      })
      ElMessage.success('笔记已更新')
    } else {
      await createNote({
        ...form.value,
        content_type: 'text/markdown',
      })
      ElMessage.success('笔记已创建')
    }
    editorVisible.value = false
    await loadNotes()
  } catch (e) {
    ElMessage.error('保存笔记失败')
    console.error(e)
  } finally {
    saving.value = false
  }
}

const confirmDelete = async (note: Note) => {
  try {
    await ElMessageBox.confirm(`确定要删除笔记「${note.title}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
    await deleteNote(note._id)
    ElMessage.success('笔记已删除')
    await loadNotes()
  } catch (e) {
    // 用户取消不提示
  }
}

onMounted(async () => {
  await Promise.all([loadNotes(), loadTags()])
})
</script>

<style scoped>
.notes-page {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.notes-header {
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

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.priority-filter {
  width: 150px;
}

.notes-table {
  background: var(--color-background);
}

.note-form {
  padding-right: 12px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 10px 0;
}
</style>

