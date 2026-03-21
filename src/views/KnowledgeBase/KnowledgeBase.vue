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
      <div class="action-buttons" v-if="!isViewer">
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
              :effect="selectedTagFilter.includes(tag.name) ? 'dark' : 'light'"
              @click="filterByTag(tag.name)"
              :class="['tag-item', { 'tag-selected': selectedTagFilter.includes(tag.name) }]"
            >
              {{ tag.name }}
            </el-tag>
          </div>
        </div>

        <!-- 当前筛选条件 -->
        <div v-if="selectedCategory || selectedTagFilter.length > 0" class="filter-info">
          <h4>当前筛选</h4>
          <div class="filter-tags">
            <el-tag
              v-if="selectedCategory"
              closable
              @close="loadDocuments({ reset: true })"
              type="primary"
              size="small"
            >
              分类: {{ selectedCategory }}
            </el-tag>
            <el-tag
              v-for="tagName in selectedTagFilter"
              :key="tagName"
              closable
              @close="filterByTag(tagName)"
              type="success"
              size="small"
            >
              标签: {{ tagName }}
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
            @click="onCardClick(doc)"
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
            <div
              class="card-meta"
              v-if="doc.visibility || doc.publicFrom || doc.publicTo || doc.public_expire_at"
            >
              <span class="meta-label">可见性：</span>
              <span class="meta-value">{{ formatVisibility(doc) }}</span>
              <template v-if="hasPublicDate(doc)">
                <span class="meta-divider">|</span>
                <span class="meta-label">公开日期：</span>
                <span class="meta-value">{{ formatPublicDateRange(doc) }}</span>
              </template>
            </div>
            <div class="card-meta card-meta-extra">
              <span class="meta-label">上传人：</span>
              <span class="meta-value">{{ formatUploader(doc) }}</span>
              <span class="meta-divider">|</span>
              <span class="meta-label">最后更新：</span>
              <span class="meta-value">{{ formatDate(doc.updated_at) }}</span>
            </div>
            <div class="card-footer">
              <div class="card-actions">
                <template v-if="isViewer">
                  <el-button size="small" type="primary" @click.stop="requestPreview(doc)">
                    申请预览
                  </el-button>
                </template>
                <template v-else>
                  <el-button v-if="canEditDoc(doc)" size="small" @click.stop="editDocument(doc)">
                    编辑
                  </el-button>
                  <el-button size="small" @click.stop="previewDocument(doc)">预览</el-button>
                </template>
                <el-dropdown trigger="click" @click.stop>
                  <el-button size="small">
                    更多<el-icon><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="shareDocument(doc)">分享</el-dropdown-item>
                      <el-dropdown-item @click="exportDocument(doc)">导出</el-dropdown-item>
                      <el-dropdown-item
                        v-if="canEditDoc(doc) || isAdmin"
                        @click="deleteDocument(doc)"
                      >
                        删除
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </div>
        </div>

        <!-- 列表视图 -->
        <el-table
          height="800px"
          v-else
          :data="filteredDocuments"
          class="document-list"
          @row-click="onRowClick"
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
          <el-table-column label="上传人" width="140">
            <template #default="scope">
              {{ formatUploader(scope.row) }}
            </template>
          </el-table-column>
          <el-table-column prop="updated_at" label="最后更新" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.updated_at) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220">
            <template #default="scope">
              <template v-if="isViewer">
                <el-button size="small" type="primary" @click.stop="requestPreview(scope.row)">
                  申请预览
                </el-button>
              </template>
              <template v-else>
                <el-button
                  v-if="canEditDoc(scope.row)"
                  size="small"
                  @click.stop="editDocument(scope.row)"
                >
                  编辑
                </el-button>
                <el-button size="small" @click.stop="previewDocument(scope.row)">预览</el-button>
              </template>
              <el-dropdown trigger="click" @click.stop>
                <el-button size="small">
                  更多<el-icon><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="shareDocument(scope.row)">分享</el-dropdown-item>
                    <el-dropdown-item @click="exportDocument(scope.row)">导出</el-dropdown-item>
                    <el-dropdown-item
                      v-if="canEditDoc(scope.row) || isAdmin"
                      @click="deleteDocument(scope.row)"
                    >
                      删除
                    </el-dropdown-item>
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

      <!-- 右侧预览区 - 用文档 id 作为 key，切换文档时整块重渲染，避免左右不一致 -->
      <div
        v-if="selectedDocument"
        :key="selectedDocument._id || selectedDocument.id"
        class="preview-panel"
      >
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
              <span>{{
                selectedDocument.author_name || selectedDocument.author_email || '未知'
              }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">访问权限：</span>
              <span>{{ formatVisibility(selectedDocument) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">文件名：</span>
              <a class="file-link" href="javascript:;" @click="handleDownloadCurrent">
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
        <div class="preview-actions" v-if="isAdmin">
          <el-button type="primary" @click="editCurrentDocument">编辑</el-button>
          <el-button @click="showVersionHistory">历史版本</el-button>
        </div>
      </div>
    </div>

    <!-- 文档上传对话框 -->
    <el-dialog v-model="showUploadDialog" title="上传文档" width="600px">
      <UploadDialog @upload-complete="onUploadComplete" @close="showUploadDialog = false" />
    </el-dialog>

    <!-- 文档详情对话框：用文档 id 作为 key，切换文档时重新挂载，保证显示的是接口返回的最新数据 -->
    <el-dialog v-model="showDetailDialog" title="文档详情" width="800px" class="detail-dialog">
      <DocumentDetail
        v-if="currentDocument"
        :key="(currentDocument as any)?._id || (currentDocument as any)?.id || ''"
        ref="documentDetailRef"
        :document="currentDocument"
        @update="onDocumentUpdate"
        @close="showDetailDialog = false"
      />
    </el-dialog>

    <!-- 版本历史对话框 -->
    <el-dialog v-model="showVersionDialog" title="版本历史" width="70%">
      <el-timeline v-if="versionHistoryList.length > 0">
        <el-timeline-item
          v-for="(version, index) in versionHistoryList"
          :key="index"
          :timestamp="formatDate(version.updated_at)"
          placement="top"
        >
          <el-card>
            <h4>{{ version.title }}</h4>
            <p>{{ version.summary || '此版本的修改摘要...' }}</p>
            <div style="margin-top: 10px">
              <el-button size="small" @click="viewVersionContent(version)">查看</el-button>
              <el-button size="small" type="primary" @click="restoreVersion(version)"
                >恢复此版本</el-button
              >
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无版本历史" />
    </el-dialog>

    <!-- 版本内容查看对话框 -->
    <el-dialog v-model="showVersionContentDialog" title="版本内容" width="80%">
      <div v-html="currentVersionContent" class="version-content-preview"></div>
      <template #footer>
        <el-button @click="showVersionContentDialog = false">关闭</el-button>
        <el-button type="primary" @click="restoreVersion(currentViewingVersion)"
          >恢复此版本</el-button
        >
      </template>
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
import {
  getDocuments,
  getDocument,
  downloadDocumentFile,
  updateDocument,
  deleteDocument as apiDeleteDocument,
} from '@/api/document'
import { getTags } from '@/api/tag'
import { getCategories, createCategory } from '@/api/category'
import { marked } from 'marked'
import UploadDialog from '@/views/KnowledgeBase/components/UploadDialog.vue'
import DocumentDetail from '@/views/KnowledgeBase/components/DocumentDetail.vue'
import { useAuthStore } from '@/stores/auth'
import { initiateViewerPreview, createPreviewQuotaRequest } from '@/api/viewer'

// 认证与角色
const authStore = useAuthStore()
const currentRole = computed<'admin' | 'user' | 'viewer'>(() => {
  // 优先从 store 获取
  const user = authStore.getCurrentUserStore
  if (user?.role) {
    return user.role as 'admin' | 'user' | 'viewer'
  }
  // fallback: 从 token 解析
  const token = localStorage.getItem('token')
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload.role) return payload.role as 'admin' | 'user' | 'viewer'
    } catch (e) {
      console.error('Failed to parse token for role:', e)
    }
  }
  return 'user'
})
const isViewer = computed(() => currentRole.value === 'viewer')
const isAdmin = computed(() => currentRole.value === 'admin')

// 是否可编辑该文档：admin 可编辑所有；user 仅当 canEdit===Y 或 true；viewer 不可编辑
const canEditDoc = (doc: any) => {
  if (!doc) return false
  if (isAdmin.value) return true
  if (isViewer.value) return false
  return doc.canEdit === 'Y' || doc.canEdit === true
}

// 当前选中文档是否可编辑（用于右侧预览区按钮）
const selectedDocCanEdit = ref(false)

// 数据状态
const searchQuery = ref('')
const selectedCategory = ref<string>('')
const selectedTagFilter = ref<string[]>([])
const viewMode = ref<'card' | 'list'>('card')
const selectedDocument = ref<any | null>(null)
const pendingSelectionId = ref<string | null>(null) // 防止连续点击时旧请求覆盖新选中
const showUploadDialog = ref(false)
const showDetailDialog = ref(false)
const currentDocument = ref<any | null>(null)
const documentDetailRef = ref<InstanceType<typeof DocumentDetail> | null>(null)

// 版本历史相关
const showVersionDialog = ref(false)
const showVersionContentDialog = ref(false)
const versionHistoryList = ref<any[]>([])
const currentViewingVersion = ref<any>(null)
const currentVersionContent = ref('')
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
  selectedCategory.value = ''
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
      category: selectedCategory.value || undefined,
      tags: selectedTagFilter.value.length > 0 ? selectedTagFilter.value : undefined,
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
  selectedCategory.value = ''
  selectedTagFilter.value = []
  currentPage.value = 1
  loadDocuments({ reset: true })
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadDocuments()
}

const createNewFolder = async () => {
  try {
    const { value } = await ElMessageBox.prompt('请输入文件夹名称', '新建文件夹', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValidator: (val) => {
        if (!val || !val.trim()) {
          return '文件夹名称不能为空'
        }
        return true
      },
    })

    if (value && value.trim()) {
      // 调用后端接口创建分类
      const newCategory = await createCategory({
        name: value.trim(),
        slug: value.trim().toLowerCase().replace(/\s+/g, '-'),
      })

      // 更新本地文件夹列表
      folders.value[0].children.push({
        id: newCategory._id || Date.now().toString(),
        label: newCategory.name,
      })

      // 刷新分类列表
      await loadCategories()

      ElMessage.success('文件夹创建成功')
    }
  } catch (error: any) {
    if (error !== 'cancel' && error?.message !== 'cancel') {
      console.error('创建文件夹失败:', error)
      ElMessage.error(error?.message || '创建文件夹失败')
    }
  }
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
    if (!selectedDocument.value) {
      ElMessage.warning('请先选择一个文档')
      return
    }

    // 模拟获取版本历史数据（实际应调用后端 API）
    versionHistoryList.value = [
      {
        title: selectedDocument.value.title,
        content: selectedDocument.value.content,
        updated_at: selectedDocument.value.updated_at,
        summary: '最新版本',
      },
      {
        title: selectedDocument.value.title,
        content: `# ${selectedDocument.value.title}\n\n这是早期版本的内容...`,
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        summary: '昨天的修改',
      },
      {
        title: selectedDocument.value.title,
        content: `# ${selectedDocument.value.title}\n\n这是更早的版本...`,
        updated_at: new Date(Date.now() - 172800000).toISOString(),
        summary: '两天前的修改',
      },
    ]
    showVersionDialog.value = true
  } catch (error) {
    ElMessage.error('加载版本历史失败')
    console.error(error)
  }
}

const viewVersionContent = (version: any) => {
  currentViewingVersion.value = version
  currentVersionContent.value = marked(version.content || '')
  showVersionContentDialog.value = true
}

const restoreVersion = async (version: any) => {
  try {
    await ElMessageBox.confirm('确定要恢复到此版本吗？当前内容将被替换。', '确认恢复', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    // 这里应该调用后端 API 恢复版本
    ElMessage.success('版本恢复成功')
    showVersionContentDialog.value = false
    showVersionDialog.value = false
    await loadDocuments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('恢复版本失败')
    }
  }
}

const handleFolderClick = (node: any) => {
  // 特殊文件夹处理
  if (node.id === 'all') {
    selectedCategory.value = ''
  } else if (node.id === 'favorites') {
    // TODO: 实现收藏筛选
    selectedCategory.value = ''
    ElMessage.info('收藏功能开发中')
    return
  } else if (node.id === 'recent') {
    // TODO: 实现最近文档筛选
    selectedCategory.value = ''
    ElMessage.info('最近文档功能开发中')
    return
  } else if (node.id === 'archived') {
    selectedCategory.value = '已归档'
  } else {
    // 普通分类文件夹
    selectedCategory.value = node.label
  }

  // 重新查询文档
  loadDocuments({ reset: true })
}

const getTagSize = (usageCount: number) => {
  if (usageCount > 100) return 'large'
  if (usageCount > 50) return 'default'
  return 'small'
}

const filterByTag = (tagName: string) => {
  // 切换标签选中状态
  const index = selectedTagFilter.value.indexOf(tagName)
  if (index > -1) {
    selectedTagFilter.value.splice(index, 1)
  } else {
    selectedTagFilter.value.push(tagName)
  }

  // 重新查询文档
  loadDocuments({ reset: true })
}

// 卡片点击：viewer 先申请预览权限再打开；user/admin 直接打开预览
const onCardClick = (doc: any) => {
  if (isViewer.value) {
    requestPreview(doc)
  } else {
    selectDocument(doc)
  }
}

// 列表行点击：同上
const onRowClick = (row: any) => {
  if (isViewer.value) {
    requestPreview(row)
  } else {
    selectDocument(row)
  }
}

const selectDocument = async (doc: any) => {
  const docId = doc._id || doc.id
  if (!docId) return

  // 立即更新为当前点击的文档 id，避免旧请求覆盖
  pendingSelectionId.value = docId
  selectedDocCanEdit.value = canEditDoc(doc)

  try {
    const full = await getDocument(docId)
    // 只有当前请求的文档仍是用户选中的才更新，避免竞态
    if (pendingSelectionId.value === docId) {
      const fullId = full._id || full.id
      if (fullId === docId) {
        selectedDocument.value = full
        selectedDocCanEdit.value = canEditDoc(full)
      }
    }
  } catch (error) {
    if (pendingSelectionId.value === docId) {
      ElMessage.error('加载文档详情失败')
      selectedDocument.value = null
    }
    console.error(error)
  } finally {
    if (pendingSelectionId.value === docId) {
      pendingSelectionId.value = null
    }
  }
}

const closePreview = () => {
  selectedDocument.value = null
  pendingSelectionId.value = null
  selectedDocCanEdit.value = false
}

// 从右侧预览区点击「编辑」时，始终用当前选中文档
const editCurrentDocument = () => {
  const doc = selectedDocument.value
  if (!doc) {
    ElMessage.warning('请先选择要编辑的文档')
    return
  }
  editDocument(doc)
}

const editDocument = async (doc: any) => {
  try {
    const docId = doc._id || doc.id
    if (!docId) {
      ElMessage.error('文档 ID 缺失')
      return
    }
    const full = await getDocument(docId)
    currentDocument.value = full
    selectedDocCanEdit.value = canEditDoc(full)
    showDetailDialog.value = true
  } catch (error) {
    ElMessage.error('加载文档详情失败')
    console.error(error)
  }
}

const previewDocument = (doc: any) => {
  selectDocument(doc)
}

// viewer 点击「申请预览」或点击卡片/行：先请求预览权限，通过后再拉取并展示内容
const requestPreview = async (doc: any) => {
  try {
    const res = await initiateViewerPreview({
      documentId: doc._id,
    })
    if (res.allowed) {
      ElMessage.success('已获得预览权限')
      await selectDocument(doc)
    } else {
      ElMessage.warning(res.message || '当前无法直接预览，需要申请额外预览次数')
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

/** 展示上传人：优先 uploader.username/email，兼容 author_name/author_email */
const formatUploader = (doc: any) => {
  const u = doc?.uploader
  if (u?.username) return u.username
  if (u?.email) return u.email
  if (doc?.author_name) return doc.author_name
  if (doc?.author_email) return doc.author_email
  return '未知'
}

const formatVisibility = (doc: any) => {
  if (doc.publicBlocked) return '已禁止公开'
  if (doc.visibility === 'public') {
    if (doc.publicTo || doc.public_expire_at) return '公开（限时）'
    return '公开'
  }
  if (doc.visibility === 'restricted') {
    const count = (doc.shared_with_emails || []).length
    return `指定人可见（${count} 人）`
  }
  return '私有'
}

const hasPublicDate = (doc: any) => {
  if (doc.visibility !== 'public') return false
  return !!(doc.publicFrom || doc.publicTo || doc.public_expire_at)
}

const formatPublicDateRange = (doc: any) => {
  const from = doc.publicFrom ?? doc.public_expire_at
  const to = doc.publicTo ?? doc.public_expire_at
  const fmt = (v: string | number | null | undefined) => {
    if (v == null) return ''
    const s = typeof v === 'number' ? new Date(v).toISOString() : String(v)
    return formatDate(s)
  }
  if (from && to) return `${fmt(from)} 至 ${fmt(to)}`
  if (to) return `至 ${fmt(to)}`
  if (from) return `自 ${fmt(from)}`
  return ''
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
    const docId = doc._id || doc.id
    if (!docId) {
      ElMessage.error('文档 ID 缺失')
      return
    }
    const blob = await downloadDocumentFile(docId)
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

// 右侧预览区下载：始终用当前选中文档
const handleDownloadCurrent = () => {
  const doc = selectedDocument.value
  if (!doc) return
  handleDownload(doc)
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
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.tag-item:hover {
  transform: scale(1.05);
}

.tag-selected {
  box-shadow: 0 0 0 2px #409eff;
}

.filter-info {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.filter-info h4 {
  font-size: 14px;
  margin-bottom: 8px;
  color: #606266;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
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

.card-meta {
  font-size: 12px;
  color: #606266;
  margin-bottom: 10px;
  line-height: 1.4;
}

.card-meta .meta-label {
  color: #909399;
  margin-right: 4px;
}

.card-meta .meta-divider {
  margin: 0 8px;
  color: #dcdfe6;
}

.card-meta-extra {
  margin-top: 6px;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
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
  background: #f8fafc;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  padding: 16px;
  overflow-y: auto;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.05);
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
  color: #1f2937;
}

.preview-metadata {
  margin-bottom: 20px;
}

.preview-metadata .meta-item {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  color: #374151;
}

.preview-metadata .meta-label {
  font-weight: 600;
  margin-right: 8px;
  width: 80px;
  color: #4b5563;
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
  color: #1f2937;
}

.preview-body :deep(h1),
.preview-body :deep(h2),
.preview-body :deep(h3) {
  margin-top: 1em;
  margin-bottom: 0.5em;
  color: #111827;
}

.preview-body :deep(p) {
  margin-bottom: 1em;
  line-height: 1.6;
  color: #374151;
}

.preview-body :deep(pre) {
  background-color: #1e293b;
  color: #e2e8f0;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
}

.preview-body :deep(code) {
  color: #10b981;
}

.preview-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
}

.preview-panel .file-link {
  color: #2563eb;
  text-decoration: none;
}

.preview-panel .file-link:hover {
  text-decoration: underline;
  color: #1d4ed8;
}

.detail-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.version-content-preview {
  max-height: 400px;
  overflow-y: auto;
  padding: 16px;
  background: #f8fafc;
  border-radius: 4px;
}

.version-content-preview :deep(h1),
.version-content-preview :deep(h2),
.version-content-preview :deep(h3) {
  margin-top: 1em;
  margin-bottom: 0.5em;
  color: #1f2937;
}

.version-content-preview :deep(p) {
  margin-bottom: 1em;
  line-height: 1.6;
  color: #374151;
}

.version-content-preview :deep(pre) {
  background-color: #1e293b;
  color: #e2e8f0;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
}
</style>
