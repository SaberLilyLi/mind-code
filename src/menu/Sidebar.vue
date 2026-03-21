<template>
  <aside class="sidebar">
    <div class="logo">MindCore</div>
    <nav class="menu">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        :class="['menu-item', { active: $route.path === item.path }]"
      >
        <span class="icon">{{ item.icon }}</span>
        <span class="text">{{ item.title }}</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const authStore = useAuthStore()

const baseMenuItems = [
  { title: '知识库', path: '/knowledge', icon: '📚' },
  { title: '笔记', path: '/notes', icon: '📝' },
  { title: '标签', path: '/tags', icon: '🏷️' },
  { title: '搜索', path: '/search', icon: '🔍' },
  { title: '资产工单', path: '/asset-orders', icon: '🧾' },
  { title: '设置', path: '/settings', icon: '⚙️' },
]

const menuItems = computed(() => {
  const user: any = authStore.getCurrentUserStore
  const role = user?.role as 'admin' | 'user' | 'viewer' | undefined
  if (role === 'admin') {
    return [...baseMenuItems, { title: '管理员', path: '/admin', icon: '🛠️' }]
  }
  return baseMenuItems
})
</script>

<style scoped>
.sidebar {
  width: 250px;
  background: #1e293b;
  color: #e2e8f0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
}

.logo {
  padding: 1.5rem 1.2rem;
  font-weight: 700;
  font-size: 1.3rem;
  color: #3b82f6;
  border-bottom: 1px solid #2d3748;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.menu {
  flex: 1;
  overflow-y: auto;
  padding: 0.8rem 0;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 0.8rem 1.5rem;
  color: inherit;
  text-decoration: none;
  transition: all 0.2s;
  border-radius: 8px;
  margin: 0.3rem 0.8rem;
  font-size: 0.95rem;
  font-weight: 500;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
}

.menu-item.active {
  background: #3b82f6;
  color: #ffffff;
  font-weight: 600;
  position: relative;
}

.menu-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: #3b82f6;
  border-radius: 4px 0 0 4px;
}

.icon {
  margin-right: 0.9rem;
  font-size: 1.1rem;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
