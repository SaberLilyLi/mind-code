<template>
  <div class="settings-page">
    <h1 class="page-title">个人设置</h1>

    <el-card class="settings-card" shadow="hover">
      <template #header>
        <span>外观</span>
      </template>
      <div class="setting-item">
        <label>主题模式</label>
        <el-radio-group v-model="themeMode">
          <el-radio-button value="light">浅色</el-radio-button>
          <el-radio-button value="dark">深色</el-radio-button>
          <el-radio-button value="system">跟随系统</el-radio-button>
        </el-radio-group>
      </div>
    </el-card>

    <el-card class="settings-card" shadow="hover">
      <template #header>
        <span>语言</span>
      </template>
      <div class="setting-item">
        <label>界面语言</label>
        <el-select v-model="locale" placeholder="选择语言" @change="onLocaleChange">
          <el-option label="简体中文" value="zh" />
          <el-option label="English" value="en" />
        </el-select>
      </div>
    </el-card>

    <el-card class="settings-card" shadow="hover">
      <template #header>
        <span>数据备份</span>
      </template>
      <div class="setting-item">
        <label>导出数据</label>
        <div class="backup-actions">
          <el-button :loading="exporting" @click="exportAsJson">
            <el-icon><Download /></el-icon>
            导出为 JSON
          </el-button>
          <el-button :loading="exporting" @click="exportAsCsv">
            <el-icon><Download /></el-icon>
            导出为 CSV
          </el-button>
        </div>
        <p class="setting-hint">将知识库文档、标签、分类导出到本地备份。</p>
      </div>
    </el-card>

    <el-card class="settings-card" shadow="hover">
      <template #header>
        <span>账号与安全</span>
      </template>
      <div class="setting-item">
        <label>个人信息</label>
        <div class="account-section">
          <div class="avatar-column">
            <div class="avatar-preview">
              <img v-if="profileForm.avatarUrl" :src="profileForm.avatarUrl" alt="avatar" />
              <div v-else class="avatar-placeholder">
                {{ profileInitial }}
              </div>
            </div>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              @change="onAvatarFileChange"
            />
            <p class="setting-hint">支持 JPG / PNG / WebP，≤ 2MB</p>
          </div>
          <div class="profile-form">
            <el-form label-width="80px">
              <el-form-item label="用户名">
                <el-input v-model="profileForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
              </el-form-item>
              <el-form-item label="当前密码">
                <el-input
                  v-model="profileForm.currentPassword"
                  type="password"
                  placeholder="如需修改密码请填写"
                  show-password
                />
              </el-form-item>
              <el-form-item label="新密码">
                <el-input
                  v-model="profileForm.newPassword"
                  type="password"
                  placeholder="至少 6 位"
                  show-password
                />
              </el-form-item>
              <el-form-item label="确认密码">
                <el-input
                  v-model="profileForm.confirmPassword"
                  type="password"
                  placeholder="再次输入新密码"
                  show-password
                />
              </el-form-item>
            </el-form>
            <div class="profile-actions">
              <el-button type="primary" :loading="savingProfile" @click="saveProfile">
                保存修改
              </el-button>
              <el-button plain @click="router.push('/knowledge')">返回知识库</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useThemeStore, type ThemeMode } from '@/stores/theme'
import { useLocaleStore, type Locale } from '@/stores/locale'
import { useAuthStore } from '@/stores/auth'
import { getProfile, updateProfile } from '@/api/auth'
import type { UserProfile } from '@/api/types/api'
import { getDocuments } from '@/api/document'
import { getTags } from '@/api/tag'
import { getCategories } from '@/api/category'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const themeStore = useThemeStore()
const localeStore = useLocaleStore()
const authStore = useAuthStore()

const themeMode = computed<ThemeMode>({
  get: () => themeStore.mode,
  set: (mode: ThemeMode) => themeStore.setTheme(mode),
})
const locale = ref<Locale>(localeStore.locale)
const exporting = ref(false)
const user = ref<{ username?: string; email?: string } | null>(null)

const profileLoading = ref(false)
const savingProfile = ref(false)
const avatarFile = ref<File | null>(null)
const profileForm = ref<{
  username: string
  email: string
  avatarUrl: string
  currentPassword: string
  newPassword: string
  confirmPassword: string
}>({
  username: '',
  email: '',
  avatarUrl: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const profileInitial = computed(() => {
  if (profileForm.value.username) return profileForm.value.username.charAt(0).toUpperCase()
  if (profileForm.value.email) return profileForm.value.email.charAt(0).toUpperCase()
  return 'U'
})

function onLocaleChange(loc: Locale) {
  localeStore.setLocale(loc)
  ElMessage.success(loc === 'zh' ? '语言已切换为简体中文' : 'Language switched to English')
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

async function exportAsJson() {
  exporting.value = true
  try {
    const [docRes, tagRes, catRes] = await Promise.all([
      getDocuments({ limit: 10000 }),
      getTags(),
      getCategories(),
    ])
    const data = {
      exportTime: new Date().toISOString(),
      documents: docRes.documents,
      tags: tagRes.tags,
      categories: catRes.categories,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    downloadBlob(blob, `mindcode-backup-${Date.now()}.json`)
    ElMessage.success('JSON 导出成功')
  } catch (e) {
    ElMessage.error('导出失败')
    console.error(e)
  } finally {
    exporting.value = false
  }
}

async function exportAsCsv() {
  exporting.value = true
  try {
    const res = await getDocuments({ limit: 10000 })
    const headers = ['id', 'title', 'category', 'tags', 'created_at', 'updated_at']
    const rows = res.documents.map((d) => [
      d._id,
      `"${(d.title || '').replace(/"/g, '""')}"`,
      `"${(d.category || '').replace(/"/g, '""')}"`,
      `"${(d.tags || []).join(', ').replace(/"/g, '""')}"`,
      d.created_at,
      d.updated_at,
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    downloadBlob(blob, `mindcode-documents-${Date.now()}.csv`)
    ElMessage.success('CSV 导出成功')
  } catch (e) {
    ElMessage.error('导出失败')
    console.error(e)
  } finally {
    exporting.value = false
  }
}

const MAX_AVATAR_SIZE = 2 * 1024 * 1024
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

const onAvatarFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  avatarFile.value = null

  if (!file) return
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    ElMessage.error('仅支持 JPG / PNG / WebP 格式的图片')
    input.value = ''
    return
  }
  if (file.size > MAX_AVATAR_SIZE) {
    ElMessage.error('图片大小不能超过 2MB')
    input.value = ''
    return
  }

  avatarFile.value = file
}

async function loadProfile() {
  profileLoading.value = true
  try {
    const profile: UserProfile = await getProfile()
    profileForm.value.username = profile.username
    profileForm.value.email = profile.email
    profileForm.value.avatarUrl = profile.avatarUrl || ''
    user.value = { username: profile.username, email: profile.email }
  } catch (e) {
    console.error('加载个人资料失败', e)
  } finally {
    profileLoading.value = false
  }
}

async function saveProfile() {
  // 基础校验
  if (!profileForm.value.username.trim()) {
    ElMessage.error('用户名不能为空')
    return
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(profileForm.value.email)) {
    ElMessage.error('请输入有效的邮箱地址')
    return
  }

  // 密码修改校验：只要任意一个密码字段填写，就要求全部填写且一致
  const hasPasswordChange =
    profileForm.value.currentPassword ||
    profileForm.value.newPassword ||
    profileForm.value.confirmPassword

  if (hasPasswordChange) {
    if (
      !profileForm.value.currentPassword ||
      !profileForm.value.newPassword ||
      !profileForm.value.confirmPassword
    ) {
      ElMessage.error('修改密码需填写当前密码、新密码和确认密码')
      return
    }
    if (profileForm.value.newPassword.length < 6) {
      ElMessage.error('新密码至少需要 6 位字符')
      return
    }
    if (profileForm.value.newPassword !== profileForm.value.confirmPassword) {
      ElMessage.error('两次输入的新密码不一致')
      return
    }
  }

  savingProfile.value = true
  try {
    const updated = await updateProfile({
      username: profileForm.value.username.trim(),
      email: profileForm.value.email.trim(),
      currentPassword: hasPasswordChange ? profileForm.value.currentPassword : undefined,
      newPassword: hasPasswordChange ? profileForm.value.newPassword : undefined,
      avatarFile: avatarFile.value,
    })

    profileForm.value.avatarUrl = updated.avatarUrl || profileForm.value.avatarUrl
    ElMessage.success('个人信息已更新')

    // 同步更新 authStore 中的用户信息
    authStore.user = {
      id: updated._id,
      email: updated.email,
      username: updated.username,
      avatarUrl: updated.avatarUrl,
    } as any
  } catch (e) {
    ElMessage.error('保存失败，请检查当前密码是否正确')
    console.error('更新个人资料失败', e)
  } finally {
    savingProfile.value = false
  }
}

onMounted(() => {
  user.value = authStore.getCurrentUserStore ?? null
  loadProfile()
})
</script>

<style scoped>
.settings-page {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px;
  overflow-y: auto;
  height: 100%;
  box-sizing: border-box;
}

.page-title {
  margin-bottom: 24px;
  font-size: 24px;
  font-weight: 600;
}

.settings-card {
  margin-bottom: 20px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.setting-item label {
  font-weight: 500;
  color: var(--color-heading);
}

.backup-actions {
  display: flex;
  gap: 12px;
}

.setting-hint {
  font-size: 13px;
  color: var(--vt-c-text-light-2);
  margin: 0;
}

.account-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.account-info .email {
  font-size: 13px;
  color: var(--vt-c-text-light-2);
}

.account-section {
  display: flex;
  gap: 24px;
}

.avatar-column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.avatar-preview {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background-mute);
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 24px;
  font-weight: 600;
}

.profile-form {
  flex: 1;
}

.profile-actions {
  margin-top: 12px;
  display: flex;
  gap: 12px;
}
</style>
