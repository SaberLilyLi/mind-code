<template>
  <div class="document-detail">
    <!-- 顶部标题栏 -->
    <div class="detail-header">
      <el-input
        v-if="isEditingTitle"
        v-model="editingDoc.title"
        @blur="finishEditTitle"
        @keyup.enter="finishEditTitle"
        ref="titleInputRef"
        size="large"
        class="title-input"
      />
      <h1 v-else @dblclick="startEditTitle" class="title-display">{{ editingDoc.title }}</h1>
      <div class="header-actions">
        <el-button @click="toggleEditMode">{{ isEditing ? '预览' : '编辑' }}</el-button>
        <el-button type="primary" @click="saveDocument" :loading="saving">保存</el-button>
        <el-button @click="shareDocument">分享</el-button>
        <el-button @click="exportDocument">导出</el-button>
        <el-button @click="showVersionHistory">历史版本</el-button>
      </div>
    </div>

    <!-- 内容区域 - 编辑/预览模式切换 -->
    <div class="content-area">
      <div v-if="isEditing" class="edit-mode">
        <el-input
          v-model="editingDoc.content"
          type="textarea"
          :rows="20"
          placeholder="在这里输入文档内容..."
          class="content-editor"
          @input="onContentInput"
        />
      </div>
      <div v-else class="preview-mode">
        <div v-html="renderedContent" class="content-preview"></div>
      </div>
    </div>

    <!-- 元数据区域 -->
    <div class="metadata-section">
      <div class="meta-row">
        <div class="meta-item">
          <span class="meta-label">标签：</span>
          <div class="tags-container">
            <el-tag
              v-for="tag in editingDoc.tags"
              :key="tag"
              closable
              @close="removeTag(tag)"
              type="info"
              style="margin-right: 8px; margin-bottom: 8px"
            >
              {{ tag }}
            </el-tag>
            <el-input
              v-if="inputtingTag"
              v-model="newTag"
              ref="tagInputRef"
              size="small"
              @keyup.enter="addTag"
              @blur="addTag"
              style="width: 120px; margin-right: 8px"
            />
            <el-button v-else size="small" @click="showTagInput">+ 添加标签</el-button>
          </div>
        </div>
        <div class="meta-item">
          <span class="meta-label">分类：</span>
          <el-select
            v-model="editingDoc.category"
            placeholder="选择分类"
            size="small"
            style="width: 200px"
          >
            <el-option
              v-for="category in availableCategories"
              :key="category._id"
              :label="category.name"
              :value="category.name"
            />
          </el-select>
        </div>
      </div>
      <div class="meta-row">
        <div class="meta-item">
          <span class="meta-label">最后修改：</span>
          <span>{{ formatDate(editingDoc.updated_at) }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">文档大小：</span>
          <span>{{ calculateDocumentSize(editingDoc.content) }}</span>
        </div>
      </div>
      <div class="meta-row">
        <div class="meta-item">
          <span class="meta-label">文件名：</span>
          <template v-if="editingDoc.file_name || newFileName">
            <a class="file-link" href="javascript:;" @click="handleDownload">
              {{ newFileName || editingDoc.file_name }}
            </a>
            <el-button text size="small" type="danger" @click="removeFile">删除文件</el-button>
          </template>
          <span v-else>无文件</span>
        </div>
        <div class="meta-item">
          <el-button
            v-if="!editingDoc.file_name && !newFileName"
            size="small"
            @click="triggerFileSelect"
          >
            上传新文件
          </el-button>
          <input
            ref="fileInputRef"
            type="file"
            accept=".md,.markdown,.txt,.pdf,.doc,.docx"
            style="display: none"
            @change="handleNewFile"
          />
        </div>
      </div>
    </div>

    <!-- 版本历史对话框 -->
    <el-dialog v-model="showVersionDialog" title="版本历史" width="70%">
      <el-timeline>
        <el-timeline-item
          v-for="(version, index) in documentVersions"
          :key="index"
          :timestamp="formatDate(version.updated_at)"
          placement="top"
        >
          <el-card>
            <h4>{{ version.title }}</h4>
            <p>{{ version.summary || '此版本的修改摘要...' }}</p>
            <div style="margin-top: 10px">
              <el-button size="small" @click="viewVersion(version)">查看</el-button>
              <el-button size="small" type="primary" @click="restoreVersion(version)"
                >恢复此版本</el-button
              >
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>

    <!-- 查看版本内容对话框 -->
    <el-dialog v-model="showVersionContentDialog" title="版本内容" width="80%">
      <div v-html="renderedVersionContent" class="version-content"></div>
      <template #footer>
        <el-button @click="showVersionContentDialog = false">关闭</el-button>
        <el-button type="primary" @click="restoreVersion(currentVersion)">恢复此版本</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { downloadDocumentFile, saveDocument as saveDocumentApi } from '@/api/document'
import { getCategories } from '@/api/category'
import { getTags } from '@/api/tag'
import { marked } from 'marked'

// 定义 props 和 emits
const props = defineProps<{ document: any }>()
const emit = defineEmits(['update', 'close'])

// 引用
const titleInputRef = ref<HTMLInputElement>()
const tagInputRef = ref<HTMLInputElement>()
const fileInputRef = ref<HTMLInputElement | null>(null)

// 状态变量
const isEditing = ref(false)
const isEditingTitle = ref(false)
const saving = ref(false)
const inputtingTag = ref(false)
const newTag = ref('')
const showVersionDialog = ref(false)
const showVersionContentDialog = ref(false)
const currentVersion = ref(null)
const availableCategories = ref([])
const availableTags = ref([])
const documentVersions = ref([])
const contentTouched = ref(false)
const newFileName = ref<string | null>(null)

// 编辑中的文档数据（确保文件名字段有值，兼容后端不同命名）
const initialFileName =
  (props.document as any).file_name ||
  (props.document as any).fileName ||
  ''

const editingDoc = ref({
  ...props.document,
  file_name: initialFileName,
})

// 统一获取文档 ID，兼容 _id / id
const getDocumentId = () => {
  return (editingDoc.value as any)._id || (editingDoc.value as any).id
}

// 渲染后的内容
const renderedContent = computed(() => {
  try {
    return marked(editingDoc.value.content || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return editingDoc.value.content || ''
  }
})

const renderedVersionContent = computed(() => {
  try {
    return marked(currentVersion.value?.content || '')
  } catch (error) {
    console.error('版本内容渲染错误:', error)
    return currentVersion.value?.content || ''
  }
})

// 方法
const toggleEditMode = () => {
  isEditing.value = !isEditing.value
}

const startEditTitle = async () => {
  isEditingTitle.value = true
  await nextTick()
  if (titleInputRef.value) {
    titleInputRef.value.focus()
  }
}

const finishEditTitle = () => {
  isEditingTitle.value = false
}

const onContentInput = () => {
  contentTouched.value = true
}

const saveDocument = async () => {
  if (!editingDoc.value.title.trim()) {
    ElMessage.error('文档标题不能为空')
    return
  }

  saving.value = true
  try {
    const payload: any = {
      title: editingDoc.value.title,
      content_type: editingDoc.value.content_type,
      category: editingDoc.value.category,
      tags: editingDoc.value.tags,
    }
    if (contentTouched.value) {
      payload.content = editingDoc.value.content
    }

    const id = getDocumentId()
    if (!id) {
      ElMessage.error('文档 ID 缺失，无法保存')
      return
    }

    await saveDocumentApi(id, payload)

    ElMessage.success('文档保存成功')
    emit('update')
  } catch (error) {
    console.error('保存文档失败:', error)
    ElMessage.error('保存文档失败')
  } finally {
    saving.value = false
  }
}

const triggerFileSelect = () => {
  fileInputRef.value?.click()
}

const handleNewFile = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    editingDoc.value.content = (e.target?.result as string) || ''
    newFileName.value = file.name
    contentTouched.value = true
  }
  reader.readAsText(file)
}

const handleDownload = async () => {
  try {
    const id = getDocumentId()
    if (!id) {
      ElMessage.error('文档 ID 缺失，无法下载')
      return
    }
    const blob = await downloadDocumentFile(id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = editingDoc.value.file_name || editingDoc.value.title || 'document'
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    ElMessage.error('文件下载失败')
    console.error(e)
  }
}

const removeFile = () => {
  editingDoc.value.file_name = ''
  newFileName.value = null
  contentTouched.value = true
}

const showTagInput = () => {
  inputtingTag.value = true
  newTag.value = ''
  nextTick(() => {
    if (tagInputRef.value) {
      tagInputRef.value.focus()
    }
  })
}

const addTag = () => {
  if (newTag.value.trim() && !editingDoc.value.tags.includes(newTag.value.trim())) {
    editingDoc.value.tags.push(newTag.value.trim())
  }
  inputtingTag.value = false
  newTag.value = ''
}

const removeTag = (tag: string) => {
  const index = editingDoc.value.tags.indexOf(tag)
  if (index > -1) {
    editingDoc.value.tags.splice(index, 1)
  }
}

const shareDocument = () => {
  ElMessage.info('分享功能待实现')
}

const exportDocument = () => {
  ElMessage.info('导出功能待实现')
}

const showVersionHistory = async () => {
  try {
    // 这里应该调用获取版本历史的API
    // 暂时模拟一些版本数据
    documentVersions.value = [
      {
        title: props.document.title,
        content: props.document.content,
        updated_at: props.document.updated_at,
        summary: '最新版本',
      },
      {
        title: props.document.title,
        content: `# ${props.document.title}\n\n这是早期版本的内容...`,
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        summary: '昨天的修改',
      },
      {
        title: props.document.title,
        content: `# ${props.document.title}\n\n这是更早的版本...`,
        updated_at: new Date(Date.now() - 172800000).toISOString(),
        summary: '两天前的修改',
      },
    ]
    showVersionDialog.value = true
  } catch (error) {
    console.error('获取版本历史失败:', error)
    ElMessage.error('获取版本历史失败')
  }
}

const viewVersion = (version: any) => {
  currentVersion.value = version
  showVersionContentDialog.value = true
}

const restoreVersion = async (version: any) => {
  try {
    await ElMessageBox.confirm('确定要恢复到此版本吗？当前内容将被替换。', '确认恢复', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    // 将版本内容应用到当前编辑文档
    editingDoc.value.content = version.content
    editingDoc.value.title = version.title

    ElMessage.success('已切换到该版本，记得保存更改')
    showVersionContentDialog.value = false
    showVersionDialog.value = false
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('恢复版本失败')
    }
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const calculateDocumentSize = (content: string) => {
  if (!content) return '0 字节'

  const bytes = new Blob([content]).size
  if (bytes < 1024) return `${bytes} 字节`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(2)} KB`
  return `${(bytes / 1048576).toFixed(2)} MB`
}

// 初始化数据
onMounted(async () => {
  try {
    const [categoriesRes, tagsRes] = await Promise.all([getCategories(), getTags()])

    availableCategories.value = categoriesRes.categories
    availableTags.value = tagsRes.tags
  } catch (error) {
    console.error('加载分类和标签失败:', error)
    ElMessage.error('加载分类和标签失败')
  }
})
</script>

<style scoped>
.document-detail {
  height: 600px;
  display: flex;
  flex-direction: column;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 16px;
}

.title-input {
  flex: 1;
  margin-right: 16px;
}

.title-display {
  flex: 1;
  margin: 0;
  cursor: pointer;
}

.title-display:hover {
  background-color: #f5f7fa;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.content-area {
  flex: 1;
  overflow: auto;
  margin-bottom: 16px;
}

.content-editor {
  width: 100%;
  height: 100%;
}

.content-preview {
  padding: 16px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.content-preview :deep(h1),
.content-preview :deep(h2),
.content-preview :deep(h3) {
  margin-top: 1em;
  margin-bottom: 0.5em;
}

.content-preview :deep(p) {
  margin-bottom: 1em;
  line-height: 1.6;
}

.content-preview :deep(pre) {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
}

.metadata-section {
  border-top: 1px solid #ebeef5;
  padding-top: 16px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}
\n .meta-item {
  display: flex;
  align-items: center;
}

.meta-label {
  font-weight: 600;
  margin-right: 8px;
  width: 80px;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.version-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 16px;
  background: white;
  border-radius: 4px;
}
</style>
