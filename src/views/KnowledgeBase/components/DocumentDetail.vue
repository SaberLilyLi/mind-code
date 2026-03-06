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
        <el-button type="primary" @click="saveDocument" :loading="saving">保存</el-button>
        <el-button @click="shareDocument">分享</el-button>
        <el-button @click="exportDocument">导出</el-button>
        <el-button @click="showVersionHistory">历史版本</el-button>
      </div>
    </div>

    <!-- 元数据区域 -->
    <div class="metadata-section">
      <div class="meta-row">
        <div class="meta-item">
          <span class="meta-label">标签：</span>
          <el-select
            v-model="editingDoc.tags"
            multiple
            filterable
            placeholder="请选择标签"
            size="small"
            style="min-width: 300px"
          >
            <el-option
              v-for="tag in availableTags"
              :key="tag._id || tag.name"
              :label="tag.name"
              :value="tag.name"
            />
          </el-select>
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
        <div class="meta-item" style="flex: 1 1 100%">
          <span class="meta-label">描述：</span>
          <el-input
            v-model="editingDoc.description"
            type="textarea"
            :rows="3"
            placeholder="请输入文件描述或备注"
          />
        </div>
      </div>

      <!-- 可见性设置 -->
      <div class="meta-row">
        <div class="meta-item">
          <span class="meta-label">可见性：</span>
          <el-radio-group v-model="editingDoc.visibility" size="small">
            <el-radio-button value="private">仅自己可见</el-radio-button>
            <el-radio-button value="restricted">指定人可见</el-radio-button>
            <el-radio-button value="public">全部可见</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- 指定人可见时，显示邮箱输入 -->
      <div v-if="editingDoc.visibility === 'restricted'" class="meta-row">
        <div class="meta-item" style="flex: 1 1 100%">
          <span class="meta-label">指定人员：</span>
          <div class="shared-emails-container">
            <el-tag
              v-for="email in editingDoc.shared_with_emails"
              :key="email"
              closable
              @close="removeSharedEmail(email)"
              type="success"
              style="margin-right: 8px; margin-bottom: 8px"
            >
              {{ email }}
            </el-tag>
            <div class="email-input-row">
              <el-input
                v-model="newSharedEmail"
                placeholder="输入邮箱地址"
                size="small"
                style="width: 250px; margin-right: 8px"
                @keyup.enter="addSharedEmail"
              />
              <el-button
                size="small"
                type="primary"
                @click="addSharedEmail"
                :disabled="editingDoc.shared_with_emails?.length >= 20"
              >
                添加
              </el-button>
            </div>
            <div class="email-hint">
              最多可添加 20 人，当前已添加 {{ editingDoc.shared_with_emails?.length || 0 }} 人
            </div>
          </div>
        </div>
      </div>

      <!-- 公开时，显示生效日期 -->
      <div v-if="editingDoc.visibility === 'public'" class="meta-row">
        <div class="meta-item">
          <span class="meta-label">公开日期：</span>
          <el-date-picker
            v-model="publicDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            size="small"
            :disabled-date="disabledDate"
            style="width: 300px"
          />
        </div>
        <div class="meta-item">
          <span class="visibility-hint">
            <el-icon><InfoFilled /></el-icon>
            不选择日期则长期公开，最多支持公开 30 天
          </span>
        </div>
      </div>

      <div class="meta-row">
        <div class="meta-item">
          <span class="meta-label">文件名：</span>
          <a class="file-link" href="javascript:;" @click="handleDownload">
            {{ displayFileName }}
          </a>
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
import { InfoFilled } from '@element-plus/icons-vue'
import { downloadDocumentFile, saveDocument as saveDocumentApi } from '@/api/document'
import { getCategories } from '@/api/category'
import { getTags } from '@/api/tag'
import { marked } from 'marked'

// 定义 props 和 emits
const props = defineProps<{ document: any }>()
const emit = defineEmits(['update', 'close'])

// 引用
const titleInputRef = ref<HTMLInputElement>()

// 状态变量
const isEditing = ref(false)
const isEditingTitle = ref(false)
const saving = ref(false)
const showVersionDialog = ref(false)
const showVersionContentDialog = ref(false)
const currentVersion = ref(null)
const availableCategories = ref([])
const availableTags = ref([])
const documentVersions = ref([])
const newSharedEmail = ref('')

// 编辑中的文档数据（确保文件名字段有值，兼容后端不同命名）
const getFileName = (doc: any) => {
  return (
    doc.file_name ||
    doc.fileName ||
    doc.filename ||
    doc.originalFileName ||
    doc.original_filename ||
    doc.name ||
    ''
  )
}

const editingDoc = ref({
  ...props.document,
  file_name: getFileName(props.document),
  visibility: props.document.visibility || 'private',
  shared_with_emails: props.document.shared_with_emails || [],
  publicFrom: props.document.publicFrom || null,
  publicTo: props.document.publicTo || null,
})

// 显示的文件名（如果没有文件名则显示标题）
const displayFileName = computed(() => {
  return editingDoc.value.file_name || editingDoc.value.title || '未命名文件'
})

// 公开日期范围
const publicDateRange = computed({
  get: () => {
    if (editingDoc.value.publicFrom && editingDoc.value.publicTo) {
      return [editingDoc.value.publicFrom, editingDoc.value.publicTo]
    }
    return null
  },
  set: (val: [string, string] | null) => {
    if (val && val.length === 2) {
      editingDoc.value.publicFrom = val[0]
      editingDoc.value.publicTo = val[1]
    } else {
      editingDoc.value.publicFrom = null
      editingDoc.value.publicTo = null
    }
  },
})

// 禁用超过30天的日期范围
const disabledDate = (date: Date) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  // 不能选择过去的日期
  if (date < today) return true
  // 不能超过30天
  const maxDate = new Date(today)
  maxDate.setDate(maxDate.getDate() + 30)
  return date > maxDate
}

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

const saveDocument = async () => {
  if (!editingDoc.value.title.trim()) {
    ElMessage.error('文档标题不能为空')
    return
  }

  saving.value = true
  try {
    const id = getDocumentId()
    if (!id) {
      ElMessage.error('文档 ID 缺失，无法保存')
      return
    }

    const payload: any = {
      title: editingDoc.value.title,
      content_type: editingDoc.value.content_type,
      category: editingDoc.value.category,
      tags: editingDoc.value.tags,
      description: (editingDoc.value as any).description,
      visibility: editingDoc.value.visibility,
      shared_with_emails:
        editingDoc.value.visibility === 'restricted' ? editingDoc.value.shared_with_emails : [],
      publicFrom: editingDoc.value.visibility === 'public' ? editingDoc.value.publicFrom : null,
      publicTo: editingDoc.value.visibility === 'public' ? editingDoc.value.publicTo : null,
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

// 添加指定可见人邮箱
const addSharedEmail = () => {
  const email = newSharedEmail.value.trim()
  if (!email) return

  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    ElMessage.warning('请输入有效的邮箱地址')
    return
  }

  // 检查是否已存在
  if (editingDoc.value.shared_with_emails.includes(email)) {
    ElMessage.warning('该邮箱已添加')
    return
  }

  // 检查数量限制
  if (editingDoc.value.shared_with_emails.length >= 20) {
    ElMessage.warning('最多只能添加 20 个指定人员')
    return
  }

  editingDoc.value.shared_with_emails.push(email)
  newSharedEmail.value = ''
}

// 移除指定可见人邮箱
const removeSharedEmail = (email: string) => {
  const index = editingDoc.value.shared_with_emails.indexOf(email)
  if (index > -1) {
    editingDoc.value.shared_with_emails.splice(index, 1)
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

// 暴露方法给父组件调用
defineExpose({
  showVersionHistory,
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

.file-link {
  color: #409eff;
  text-decoration: none;
  cursor: pointer;
}

.file-link:hover {
  text-decoration: underline;
  color: #66b1ff;
}

.no-file {
  color: #909399;
}

.shared-emails-container {
  flex: 1;
}

.email-input-row {
  display: flex;
  align-items: center;
  margin-top: 8px;
}

.email-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.visibility-hint {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
}

.visibility-hint .el-icon {
  font-size: 14px;
}
</style>
