<template>
  <header class="header">
    <router-link to="/knowledge" class="logo">
      <span class="icon">🧠</span>
      <span>MindCode</span>
    </router-link>
    <div class="user-actions">
      <el-tooltip :content="themeStore.isDark ? '切换为浅色' : '切换为深色'" placement="bottom">
        <el-button
          :icon="themeStore.isDark ? Sunny : Moon"
          circle
          text
          @click="toggleTheme"
          class="theme-btn"
        />
      </el-tooltip>
      <el-tag :type="roleTagType" size="small" class="role-tag">
        {{ roleLabel }}
      </el-tag>
      <el-dropdown trigger="click" @command="handleUserCommand">
        <div class="user-trigger">
          <div class="user-avatar">
            <span class="avatar-text">{{ displayName }}</span>
          </div>
          <el-icon><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item disabled>{{ userEmail }}</el-dropdown-item>
            <el-dropdown-item divided command="settings">
              <el-icon><Setting /></el-icon>
              设置
            </el-dropdown-item>
            <el-dropdown-item command="logout">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { Sunny, Moon, ArrowDown, Setting, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const displayName = computed(() => {
  const u = authStore.getCurrentUserStore
  if (!u) return '未登录'
  return (u as { username?: string; email?: string }).username || (u as { email?: string }).email?.split('@')[0] || '用户'
})

const userEmail = computed(() => {
  const u = authStore.getCurrentUserStore
  return (u as { email?: string })?.email || ''
})

const userRole = computed(() => {
  // 优先从 store 获取
  const u = authStore.getCurrentUserStore
  if ((u as { role?: string })?.role) {
    return (u as { role?: string }).role as string
  }
  // fallback: 从 token 解析
  const token = localStorage.getItem('token')
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload.role) return payload.role as string
    } catch (e) {
      console.error('Failed to parse token for role:', e)
    }
  }
  return 'user'
})

const roleLabel = computed(() => {
  const labels: Record<string, string> = {
    admin: '管理员',
    user: '用户',
    viewer: '访客',
  }
  return labels[userRole.value] || '用户'
})

const roleTagType = computed(() => {
  const types: Record<string, string> = {
    admin: 'danger',
    user: 'primary',
    viewer: 'info',
  }
  return types[userRole.value] || 'primary'
})

function toggleTheme() {
  const next = themeStore.isDark ? 'light' : 'dark'
  themeStore.setTheme(next)
}

function handleUserCommand(command: string) {
  if (command === 'logout') {
    authStore.logoutAction()
    router.push('/login')
  } else if (command === 'settings') {
    router.push('/settings')
  }
}
</script>

<style scoped>
.header {
  background: var(--color-background);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.8rem;
  position: relative;
  z-index: 100;
}

.logo {
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--color-heading);
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.logo:hover {
  color: var(--color-heading);
  opacity: 0.9;
}

.icon {
  font-size: 1.4rem;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.theme-btn {
  font-size: 1.1rem;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
}

.user-trigger:hover {
  background: var(--color-background-mute);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.role-tag {
  font-weight: 500;
}
</style>
