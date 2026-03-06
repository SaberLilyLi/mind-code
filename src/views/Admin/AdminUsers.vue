<template>
  <div class="admin-page">
    <h1 class="page-title">管理员控制台</h1>

    <el-card class="card">
      <template #header>
        <div class="card-header">
          <span>用户列表（user / viewer）</span>
          <div class="filters">
            <el-select
              v-model="filterRole"
              placeholder="角色"
              clearable
              size="small"
              style="width: 140px"
            >
              <el-option label="全部" :value="undefined" />
              <el-option label="管理员 (admin)" value="admin" />
              <el-option label="用户 (user)" value="user" />
              <el-option label="查看者 (viewer)" value="viewer" />
            </el-select>
            <el-input
              v-model="keyword"
              placeholder="关键字（用户名/邮箱）"
              size="small"
              style="width: 200px"
              clearable
              @keyup.enter="loadUsers"
            />
            <el-input
              v-model="filterUsername"
              placeholder="用户名"
              size="small"
              style="width: 120px"
              clearable
            />
            <el-input
              v-model="filterEmail"
              placeholder="邮箱"
              size="small"
              style="width: 160px"
              clearable
            />
            <el-button size="small" type="primary" @click="loadUsers">查询</el-button>
          </div>
        </div>
      </template>

      <el-table :data="users" stripe style="width: 100%" height="800px" v-loading="loadingUsers">
        <el-table-column prop="username" label="用户名" width="180" />
        <el-table-column prop="email" label="邮箱" width="220" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.role === 'admin'" type="danger">admin</el-tag>
            <el-tag v-else-if="scope.row.role === 'user'" type="success">user</el-tag>
            <el-tag v-else type="info">viewer</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160">
          <template #default="scope">
            <el-button size="small" @click="openUserDetail(scope.row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @current-change="loadUsers"
          @size-change="loadUsers"
        />
      </div>
    </el-card>

    <el-drawer
      v-model="showDetail"
      :title="detailTitle"
      size="60%"
      :append-to-body="true"
      :destroy-on-close="true"
    >
      <div v-if="currentDetail" class="detail-content">
        <h3>基础信息</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户名">{{
            currentDetail.basicInfo.username
          }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{
            currentDetail.basicInfo.email
          }}</el-descriptions-item>
          <el-descriptions-item label="角色">{{
            currentDetail.basicInfo.role
          }}</el-descriptions-item>
        </el-descriptions>

        <template v-if="currentDetail.basicInfo.role === 'user'">
          <h3 style="margin-top: 20px">文档提交 / 修改记录</h3>
          <el-table :data="currentDetail.documentActivityLogs || []" size="small" max-height="500">
            <el-table-column prop="documentTitle" label="标题" />
            <el-table-column prop="action" label="操作类型" width="120" />
            <el-table-column prop="updatedAt" label="时间" width="180" />
            <el-table-column label="下载" width="120">
              <template #default="scope">
                <el-button
                  size="small"
                  type="primary"
                  @click="downloadFromLog(scope.row)"
                  :disabled="!getDocumentIdFromLog(scope.row)"
                >
                  下载文件
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </template>

        <template v-else-if="currentDetail.basicInfo.role === 'viewer'">
          <h3 style="margin-top: 20px">预览记录</h3>
          <el-table :data="currentDetail.previewLogs || []" size="small" height="220">
            <el-table-column prop="documentTitle" label="文档标题" />
            <el-table-column prop="previewedAt" label="预览时间" width="180" />
            <el-table-column prop="result" label="结果" width="120" />
          </el-table>

          <h3 style="margin-top: 20px">预览配额申请</h3>
          <el-table :data="currentDetail.quotaRequests || []" size="small" height="220">
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column prop="createdAt" label="创建时间" width="180" />
            <el-table-column prop="comment" label="申请说明" />
          </el-table>

          <h3 style="margin-top: 20px">权限与配额设置</h3>
          <el-form :model="viewerConfigForm" label-width="120px" style="max-width: 520px">
            <el-form-item label="升级为 user">
              <el-radio-group v-model="viewerConfigForm.mode">
                <el-radio label="temporary">临时</el-radio>
                <el-radio label="permanent">永久</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="临时截止时间" v-if="viewerConfigForm.mode === 'temporary'">
              <el-date-picker
                v-model="viewerConfigForm.temporaryUntil"
                type="datetime"
                placeholder="选择截止时间"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="每日预览上限">
              <el-input-number v-model="viewerConfigForm.dailyLimit" :min="1" :max="1000" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="applyViewerConfig" :loading="updatingViewer"
                >保存设置</el-button
              >
            </el-form-item>
          </el-form>
        </template>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  queryAdminUsers,
  getAdminUserDetail,
  type AdminUserSummary,
  type AdminUserDetail,
  updateViewerRole,
  updateViewerPreviewConfig,
} from '@/api/admin'
import { downloadDocumentFile } from '@/api/document'

const users = ref<AdminUserSummary[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)
const loadingUsers = ref(false)
const filterRole = ref<'admin' | 'user' | 'viewer' | undefined>(undefined)
const keyword = ref('')
const filterUsername = ref('')
const filterEmail = ref('')

const showDetail = ref(false)
const currentDetail = ref<AdminUserDetail | null>(null)
const detailTitle = computed(() =>
  currentDetail.value ? `用户详情：${currentDetail.value.basicInfo.username}` : '用户详情',
)

const viewerConfigForm = ref<{
  mode: 'temporary' | 'permanent'
  temporaryUntil: Date | null
  dailyLimit: number | null
}>({
  mode: 'permanent',
  temporaryUntil: null,
  dailyLimit: null,
})

const updatingViewer = ref(false)

const loadUsers = async () => {
  loadingUsers.value = true
  try {
    const result = await queryAdminUsers({
      role: filterRole.value,
      keyword: keyword.value || undefined,
      username: filterUsername.value || undefined,
      email: filterEmail.value || undefined,
      page: currentPage.value,
      limit: pageSize.value,
    })
    users.value = result.users
    total.value = result.total
  } catch (e) {
    console.error(e)
    ElMessage.error('加载用户列表失败')
  } finally {
    loadingUsers.value = false
  }
}

const openUserDetail = async (user: AdminUserSummary) => {
  try {
    const detail = await getAdminUserDetail(user._id, {
      includeActivityLogs: user.role === 'user',
      includePreviewLogs: user.role === 'viewer',
    })
    currentDetail.value = detail

    if (user.role === 'viewer') {
      const cfg: any = detail.currentQuotaConfig || {}
      viewerConfigForm.value.dailyLimit = cfg.dailyLimit || 10
      viewerConfigForm.value.mode = 'permanent'
      viewerConfigForm.value.temporaryUntil = null
    }

    showDetail.value = true
  } catch (e) {
    console.error(e)
    ElMessage.error('加载用户详情失败')
  }
}

const getDocumentIdFromLog = (log: any): string | null => {
  return log.documentId || log.document_id || null
}

const downloadFromLog = async (log: any) => {
  const id = getDocumentIdFromLog(log)
  if (!id) {
    ElMessage.error('无法获取文档 ID')
    return
  }
  try {
    const blob = await downloadDocumentFile(id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = log.documentTitle || 'document'
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    console.error(e)
    ElMessage.error('下载失败')
  }
}

const applyViewerConfig = async () => {
  if (!currentDetail.value) return
  const viewerId = currentDetail.value.basicInfo._id
  updatingViewer.value = true
  try {
    // 更新角色
    await updateViewerRole(viewerId, {
      mode: viewerConfigForm.value.mode,
      temporaryUntil:
        viewerConfigForm.value.mode === 'temporary' && viewerConfigForm.value.temporaryUntil
          ? viewerConfigForm.value.temporaryUntil.toISOString()
          : undefined,
    })

    // 更新每日预览配额
    if (viewerConfigForm.value.dailyLimit && viewerConfigForm.value.dailyLimit > 0) {
      await updateViewerPreviewConfig(viewerId, {
        dailyLimit: viewerConfigForm.value.dailyLimit,
      })
    }

    ElMessage.success('已更新 viewer 权限与预览配置')
  } catch (e) {
    console.error(e)
    ElMessage.error('更新配置失败')
  } finally {
    updatingViewer.value = false
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
}

.card {
  margin-top: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filters {
  display: flex;
  gap: 8px;
  align-items: center;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
