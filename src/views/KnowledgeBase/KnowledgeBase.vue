<template>
  <div class="knowledge-base">
    <!-- 顶部导航栏 -->
    <div class="top-nav">
      <div class="search-container">
        <el-input v-model="searchQuery" placeholder="搜索文档、标签、关键词" prefix-icon="Search" />
        <div class="search-actions">
          <el-button type="primary" size="small" @click="handleQuery">查询</el-button>
          <el-button size="small" @click="handleReset">重置</el-button>
        </div>
      </div>
      <div class="action-buttons">
        <el-button type="primary" @click="showUploadDialog = true">
          <el-icon><Plus /></el-icon>
          上传文档
        </el-button>
        <el-button type="primary" @click="createNewFolder">
          <el-icon><Folder /></el-icon>
          新建文件夹
        </el-button>
        <el-button @click="exportData">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <!-- 左侧导航区 -->
      <div class="sidebar">
        <!-- 文件夹树 -->
        <div class="folder-section">
          <h3>文件夹</h3>
          <el-tree
            :data="folders"
            :props="folderProps"
            @node-click="handleFolderClick"
            node-key="id"
            default-expand-all
          >
            <template #default="{ data }">
              <span class="folder-node">
                <el-icon><FolderOpened /></el-icon>
                {{ data.label }}
              </span>
            </template>
          </el-tree>
        </div>

        <!-- 标签云 -->
        <div class="tags-section">
          <h3>标签云</h3>
          <div class="tag-cloud">
            <el-tag
              v-for="tag in tags"
              :key="tag._id"
              :size="getTagSize(tag.usage_count)"
              :style="{ backgroundColor: tag.color }"
              @click="filterByTag(tag.name)"
              class="tag-item"
            >
              {{ tag.name }}
            </el-tag>
          </div>
        </div>
      </div>

      <!-- 中间内容区 - 文档列表 -->
      <div class="content-area" ref="contentAreaRef">
        <div class="view-controls">
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="card">卡片视图</el-radio-button>
            <el-radio-button label="list">列表视图</el-radio-button>
          </el-radio-group>
        </div>

        <!-- 文档列表 -->
        <div v-if="viewMode === 'card'" class="document-cards">
          <div
            v-for="doc in filteredDocuments"
            :key="doc._id"
            class="document-card"
            @click="selectDocument(doc)"
          >
            <div class="card-header">
              <el-icon class="doc-type-icon">
                <Document />
              </el-icon>
              <h3>{{ doc.title }}</h3>
            </div>
            <div class="card-tags">
              <el-tag v-for="tag in doc.tags.slice(0, 3)" :key="tag" size="small" type="info">
                {{ tag }}
              </el-tag>
            </div>
            <div class="card-footer">
              <span class="update-time">{{ formatDate(doc.updated_at) }}</span>
              <div class="card-actions">
                <el-button
                  v-if="!isViewer"
                  size="small"
                  @click.stop="editDocument(doc)"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="!isViewer"
                  size="small"
                  @click.stop="previewDocument(doc)"
                >
                  预览
                </el-button>
                <el-button
                  v-else
                  size="small"
                  type="primary"
                  @click.stop="requestPreview(doc)"
                >
                  申请预览
                </el-button>
                <el-dropdown trigger="click">
                  <el-button size="small">
                    更多<el-icon><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="shareDocument(doc)">分享</el-dropdown-item>
                      <el-dropdown-item @click="exportDocument(doc)">导出</el-dropdown-item>
                      <el-dropdown-item @click="deleteDocument(doc)">删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </div>
        </div>

        <!-- 列表视图 -->
        <el-table
          v-else
          :data="filteredDocuments"
          class="document-list"
          @row-click="selectDocument"
        >
          <el-table-column prop="title" label="标题" width="300">
            <template #default="scope">
              <a class="file-link" href="javascript:;" @click.stop="handleDownload(scope.row)">
                {{ scope.row.title }}
              </a>
            </template>
          </el-table-column>
          <el-table-column label="标签">
            <template #default="scope">
              <el-tag
                v-for="tag in scope.row.tags.slice(0, 3)"
                :key="tag"
                size="small"
                type="info"
                style="margin-right: 4px; margin-bottom: 4px"
              >
                {{ tag }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="updated_at" label="最后修改" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.updated_at) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220">
            <template #default="scope">
              <el-button
                v-if="!isViewer"
                size="small"
                @click.stop="editDocument(scope.row)"
              >
                编辑
              </el-button>
              <el-button
                v-if="!isViewer"
                size="small"
                @click.stop="previewDocument(scope.row)"
              >
                预览
              </el-button>
              <el-button
                v-else
                size="small"
                type="primary"
                @click.stop="requestPreview(scope.row)"
              >
                申请预览
              </el-button>
              <el-dropdown trigger="click">
                <el-button size="small">
                  更多<el-icon><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="shareDocument(scope.row)">分享</el-dropdown-item>
                    <el-dropdown-item @click="exportDocument(scope.row)">导出</el-dropdown-item>
                    <el-dropdown-item @click="deleteDocument(scope.row)">删除</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="viewMode === 'list' && total > pageSize" class="pagination-wrapper">
          <el-pagination
            :current-page="currentPage"
            :page-size="pageSize"
            layout="prev, pager, next, jumper"
            :total="total"
            @current-change="handlePageChange"
          />
        </div>
      </div>

      <!-- 右侧预览区 - 默认隐藏 -->
      <div v-if="selectedDocument" class="preview-panel">
        <div class="preview-header">
          <h2>{{ selectedDocument.title }}</h2>
          <el-button @click="closePreview">关闭</el-button>
        </div>
        <div class="preview-content">
          <div class="preview-metadata">
            <div class="meta-item">
              <span class="meta-label">标签：</span>
              <el-tag v-for="tag in selectedDocument.tags" :key="tag" size="small" type="info">
                {{ tag }}
              </el-tag>
            </div>
            <div class="meta-item">
              <span class="meta-label">分类：</span>
              <span>{{ selectedDocument.category || '无' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">最后修改：</span>
              <span>{{ formatDate(selectedDocument.updated_at) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">上传人：</span>
              <span>{{ selectedDocument.author_name || selectedDocument.author_email || '未知' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">访问权限：</span>
              <span>{{ formatVisibility(selectedDocument) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">文件名：</span>
              <a class="file-link" href="javascript:;" @click="handleDownload(selectedDocument)">
                {{ selectedDocument.file_name || selectedDocument.title }}
              </a>
            </div>
            <div class="meta-item">
              <span class="meta-label">大小：</span>
              <span>{{ formatSize(selectedDocument) }}</span>
            </div>
          </div>
          <div class="preview-body">
            <div v-html="renderMarkdown(selectedDocument.content)"></div>
          </div>
        </div>
        <div class="preview-actions" v-if="!isViewer">
          <el-button @click="editDocument(selectedDocument)">编辑</el-button>
          <el-button @click="saveDocument(selectedDocument)">保存</el-button>
          <el-button @click="showVersionHistory">历史版本</el-button>
        </div>
      </div>
    </div>

    <!-- 文档上传对话框 -->
    <el-dialog v-model="showUploadDialog" title="上传文档" width="600px">
      <UploadDialog @upload-complete="onUploadComplete" @close="showUploadDialog = false" />
    </el-dialog>

    <!-- 文档详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="文档详情" width="80%" class="detail-dialog">
      <DocumentDetail
        v-if="currentDocument"
        :document="currentDocument"
        @update="onDocumentUpdate"
        @close="showDetailDialog = false"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Plus,
  Folder,
  Download,
  Search,
  ArrowDown,
  FolderOpened,
} from '@element-plus/icons-vue'
import { getDocuments, getDocument, downloadDocumentFile, updateDocument, deleteDocument as apiDeleteDocument } from '@/api/document'
import { getTags } from '@/api/tag'
import { getCategories } from '@/api/category'
import { marked } from 'marked'
import UploadDialog from '@/views/KnowledgeBase/components/UploadDialog.vue'
import DocumentDetail from '@/views/KnowledgeBase/components/DocumentDetail.vue'
import { useAuthStore } from '@/stores/auth'
import { initiateViewerPreview, createPreviewQuotaRequest } from '@/api/viewer'

// 认证与角色
const authStore = useAuthStore()
const currentUser = authStore.getCurrentUserStore as any
const currentRole = computed<'admin' | 'user' | 'viewer'>(() => {
  const role = (currentUser.value as any)?.role as 'admin' | 'user' | 'viewer' | undefined
  return role || 'user'
})
const isViewer = computed(() => currentRole.value === 'viewer')

// 数据状态
const searchQuery = ref('')
const viewMode = ref<'card' | 'list'>('card')
const selectedDocument = ref<any | null>(null)
const showUploadDialog = ref(false)
const showDetailDialog = ref(false)
const currentDocument = ref<any | null>(null)
const documents = ref<any[]>([])
const tags = ref([])
const categories = ref([])

const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const contentAreaRef = ref<HTMLElement | null>(null)
const isLoadingMore = ref(false)

const route = useRoute()

// 文件夹树配置
const folderProps = {
  children: 'children',
  label: 'label',
}

// 文件夹数据
const folders = ref([
  {
    id: 'all',
    label: '所有文档',
    children: [
      { id: 'favorites', label: '收藏' },
      { id: 'recent', label: '最近' },
      { id: 'archived', label: '已归档' },
    ],
  },
])

// 过滤后的文档（当前已使用后端分页与搜索，这里直接返回列表）
const filteredDocuments = computed(() => documents.value)

// 方法
const loadDocuments = async (options: { reset?: boolean; append?: boolean } = {}) => {
  const { reset = false, append = false } = options
  if (reset) {
    currentPage.value = 1
    if (!append) {
      documents.value = []
    }
  }
  try {
    const response = await getDocuments({
      keyword: searchQuery.value || undefined,
      page: currentPage.value,
      limit: pageSize.value,
    })
    total.value = response.total ?? response.documents.length ?? 0
    if (append) {
      documents.value = [...documents.value, ...response.documents]
    } else {
      documents.value = response.documents
    }
  } catch (error) {
    ElMessage.error('加载文档失败')
    console.error(error)
  }
}

const loadTags = async () => {
  try {
    const response = await getTags()
    tags.value = response?.tags ?? []
  } catch (error) {
    ElMessage.error('加载标签失败')
    console.error(error)
  }
}

const loadCategories = async () => {
  try {
    const response = await getCategories()
    categories.value = response?.categories ?? []

    // 将分类添加到文件夹树
    const categoryNodes = response.categories.map((cat) => ({
      id: cat._id,
      label: cat.name,
    }))

    folders.value[0].children = [
      { id: 'favorites', label: '收藏' },
      { id: 'recent', label: '最近' },
      { id: 'archived', label: '已归档' },
      ...categoryNodes,
    ]
  } catch (error) {
    ElMessage.error('加载分类失败')
    console.error(error)
  }
}

const handleSearch = () => {
  // 搜索已经在computed中处理
}

const handleQuery = () => {
  loadDocuments({ reset: true })
}

const handleReset = () => {
  searchQuery.value = ''
  currentPage.value = 1
  loadDocuments({ reset: true })
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadDocuments()
}

const createNewFolder = () => {
  ElMessageBox.prompt('请输入文件夹名称', '新建文件夹', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  })
    .then(({ value }) => {
      if (value) {
        folders.value[0].children.push({
          id: Date.now().toString(),
          label: value,
        })
        ElMessage.success('文件夹创建成功')
      }
    })
    .catch(() => {
      // 用户取消操作
    })
}

const exportData = async () => {
  try {
    // 模拟导出数据逻辑
    const response = await fetch('/api/export', { method: 'GET' })
    if (!response.ok) throw new Error('导出失败')

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '导出数据.zip'
    a.click()
    window.URL.revokeObjectURL(url)

    ElMessage.success('数据导出成功')
  } catch (error) {
    ElMessage.error('数据导出失败')
    console.error(error)
  }
}

const shareDocument = (doc) => {
  try {
    const shareUrl = `${window.location.origin}/share/${doc._id}`
    navigator.clipboard.writeText(shareUrl)
    ElMessage.success('分享链接已复制到剪贴板')
  } catch (error) {
    ElMessage.error('分享失败')
    console.error(error)
  }
}

const saveDocument = async (doc) => {
  try {
    const payload = {
      title: doc.title,
      content: doc.content,
      content_type: doc.content_type,
      category: doc.category,
      tags: doc.tags,
    }
    await updateDocument(doc._id, payload)

    ElMessage.success('文档保存成功')
    await loadDocuments() // 重新加载文档列表
  } catch (error) {
    ElMessage.error('保存文档失败')
    console.error(error)
  }
}

const showVersionHistory = async () => {
  try {
    ElMessage.info('版本历史功能开发中')
    // 可在此处实现版本历史的逻辑
  } catch (error) {
    ElMessage.error('加载版本历史失败')
    console.error(error)
  }
}

const handleFolderClick = (node) => {
  console.log('Folder clicked:', node)
  // 实现按文件夹筛选文档
}

const getTagSize = (usageCount: number) => {
  if (usageCount > 100) return 'large'
  if (usageCount > 50) return 'default'
  return 'small'
}

const filterByTag = (tagName: string) => {
  searchQuery.value = tagName
}

const selectDocument = async (doc: any) => {
  try {
    const full = await getDocument(doc._id)
    selectedDocument.value = full
  } catch (error) {
    ElMessage.error('加载文档详情失败')
    console.error(error)
  }
}

const closePreview = () => {
  selectedDocument.value = null
}

const editDocument = async (doc: any) => {
  try {
    const full = await getDocument(doc._id)
    currentDocument.value = full
    showDetailDialog.value = true
  } catch (error) {
    ElMessage.error('加载文档详情失败')
    console.error(error)
  }
}

const previewDocument = (doc) => {
  selectDocument(doc)
}

const requestPreview = async (doc: any) => {
  try {
    const res = await initiateViewerPreview({
      documentId: doc._id,
    })
    if (res.allowed) {
      ElMessage.success('已获得预览权限')
      selectDocument(doc)
    } else {
      ElMessage.warning(res.message || '当前无法直接预览，需要申请额外预览次数')
      // 自动尝试创建预览配额申请
      try {
        await createPreviewQuotaRequest({})
        ElMessage.success('已提交预览配额申请，请等待管理员处理')
      } catch (e) {
        console.error(e)
        ElMessage.error('提交预览配额申请失败')
      }
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('预览请求失败')
  }
}

const deleteDocument = async (doc) => {
  try {
    await ElMessageBox.confirm(`确定要删除文档 "${doc.title}" 吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    await apiDeleteDocument(doc._id)
    await loadDocuments() // 重新加载文档列表
    ElMessage.success('文档删除成功')

    // 如果删除的是当前选中的文档，则清除预览
    if (selectedDocument.value && selectedDocument.value._id === doc._id) {
      closePreview()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除文档失败')
    }
  }
}

const renderMarkdown = (content: string) => {
  try {
    return marked(content || '')
  } catch (error) {
    console.error('Markdown渲染错误:', error)
    return content || ''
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

const formatVisibility = (doc: any) => {
  if (doc.visibility === 'public') {
    if (doc.public_expire_at) {
      return `公开至 ${formatDate(doc.public_expire_at)}`
    }
    return '公开'
  }
  if (doc.visibility === 'restricted') {
    const count = (doc.shared_with_emails || []).length
    return `指定人可见（${count} 人）`
  }
  return '私有'
}

const formatSize = (doc: any) => {
  const size = doc.size
  if (!size || size <= 0) return '未知'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

const handleDownload = async (doc: any) => {
  try {
    const blob = await downloadDocumentFile(doc._id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = doc.file_name || `${doc.title || 'document'}`
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    ElMessage.error('文件下载失败')
    console.error(e)
  }
}

const onUploadComplete = () => {
  showUploadDialog.value = false
  loadDocuments({ reset: true }) // 上传完成后重新加载文档列表
}

const onDocumentUpdate = () => {
  showDetailDialog.value = false
  loadDocuments({ reset: true }) // 更新后重新加载文档列表
}

const openFromRoute = () => {
  const id = route.query.openId as string | undefined
  if (!id || !documents.value.length) return
  const doc = documents.value.find((d) => d._id === id)
  if (doc) {
    selectDocument(doc)
  }
}

const handleScroll = () => {
  if (viewMode.value !== 'card') return
  const el = contentAreaRef.value
  if (!el || isLoadingMore.value) return
  const threshold = 200
  // 只有用户实际向下滚动了一段距离后才触发加载更多，避免初始渲染就自动触发
  if (
    el.scrollTop > 0 &&
    el.scrollHeight - el.scrollTop - el.clientHeight < threshold &&
    documents.value.length < total.value
  ) {
    isLoadingMore.value = true
    currentPage.value += 1
    loadDocuments({ append: true })
      .catch((e) => {
        console.error('加载更多文档失败', e)
      })
      .finally(() => {
        isLoadingMore.value = false
      })
  }
}

onMounted(async () => {
  await Promise.all([loadDocuments({ reset: true }), loadTags(), loadCategories()])
  openFromRoute()
  if (contentAreaRef.value) {
    contentAreaRef.value.addEventListener('scroll', handleScroll)
  }
})

watch(
  () => route.query.openId,
  () => {
    openFromRoute()
  },
)

onUnmounted(() => {
  if (contentAreaRef.value) {
    contentAreaRef.value.removeEventListener('scroll', handleScroll)
  }
})
</script>

<style scoped>
.knowledge-base {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.top-nav {
  padding: 16px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-container {
  width: 400px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-actions {
  display: flex;
  gap: 8px;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 280px;
  background: white;
  border-right: 1px solid #e4e7ed;
  padding: 16px;
  overflow-y: auto;
}

.folder-section h3,
.tags-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
}

.folder-node {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  cursor: pointer;
  transition: transform 0.2s;
}

.tag-item:hover {
  transform: scale(1.05);
}

.content-area {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background: #fafafa;
}

.view-controls {
  margin-bottom: 16px;
}

.document-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.document-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
}

.document-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.doc-type-icon {
  color: #409eff;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-tags {
  margin-bottom: 12px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #ebeef5;
  padding-top: 12px;
}

.update-time {
  font-size: 12px;
  color: #909399;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.document-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.preview-panel {
  width: 400px;
  background: white;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  padding: 16px;
  overflow-y: auto;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.preview-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.preview-metadata {
  margin-bottom: 20px;
}

.meta-item {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
}

.meta-label {
  font-weight: 600;
  margin-right: 8px;
  width: 80px;
}

.preview-body {
  flex: 1;
  overflow-y: auto;
}

.preview-body :deep(h1),
.preview-body :deep(h2),
.preview-body :deep(h3) {
  margin-top: 1em;
  margin-bottom: 0.5em;
}

.preview-body :deep(p) {
  margin-bottom: 1em;
  line-height: 1.6;
}

.preview-body :deep(pre) {
  background-color: #f5f7fa;
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
}

.preview-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
}

.detail-dialog :deep(.el-dialog__body) {
  padding: 0;
}
</style>
