<template>
  <aside class="sidebar">
    <div class="logo">MindCore</div>
    <nav>
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        :class="{ active: $route.path === item.path }"
      >
        <span>{{ item.title }}</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const menuItems = ref([
  { title: '知识库', path: '/knowledge', icon: 'knowledge' },
  { title: '笔记', path: '/notes', icon: 'note' },
  { title: '标签', path: '/tags', icon: 'tag' },
  { title: '搜索', path: '/search', icon: 'search' },
  { title: '设置', path: '/settings', icon: 'settings' },
])
</script>
<style lang="scss" scoped>
.sidebar {
  width: 250px;
  background: #1e293b; /* 深色背景 */
  color: #e2e8f0; /* 浅色文字 */
  height: 100vh;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);

  .logo {
    padding: 1.5rem 1.2rem;
    font-weight: 700;
    font-size: 1.3rem;
    color: #3b82f6; /* 亮蓝色强调 */
    border-bottom: 1px solid #2d3748;
    display: flex;
    align-items: center;
    gap: 0.8rem;
    svg {
      width: 1.5rem;
      height: 1.5rem;
    }
  }

  nav {
    flex: 1;
    overflow-y: auto;
    padding: 0.8rem 0;

    a {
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

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        color: #f1f5f9;
      }

      &.active {
        background: #3b82f6; /* 激活项亮蓝色 */
        color: #ffffff;
        font-weight: 600;
        position: relative;

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 4px;
          background: #3b82f6;
          border-radius: 4px 0 0 4px;
        }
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
    }
  }
}
</style>
