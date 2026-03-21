import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/views/Layout.vue'
import { getAccessToken } from '@/utils/auth'
const routes = [
  {
    path: '/',
    redirect: '/knowledge'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register/Register.vue'),
    meta: { title: '注册', requiresAuth: false }
  },
  {
    path: '/', // 作为布局的父路径
    component: Layout, // ✅ 关键：使用Layout作为父组件
    children: [
      {
        path: 'knowledge',
        name: 'KnowledgeBase',
        component: () => import('@/views/KnowledgeBase/KnowledgeBase.vue'),
        meta: { title: '知识库', requiresAuth: true }
      },
      {
        path: 'notes',
        name: 'Notes',
        component: () => import('@/views/Notes/Notes.vue'),
        meta: { title: '笔记', requiresAuth: true }
      },
      {
        path: 'tags',
        name: 'Tags',
        component: () => import('@/views/Tags/Tags.vue'),
        meta: { title: '标签', requiresAuth: true }
      },
      {
        path: 'search',
        name: 'Search',
        component: () => import('@/views/Search/Search.vue'),
        meta: { title: '搜索', requiresAuth: true }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/Settings/Settings.vue'),
        meta: { title: '设置', requiresAuth: true }
      },
      {
        path: 'admin',
        name: 'AdminUsers',
        component: () => import('@/views/Admin/AdminUsers.vue'),
        meta: { title: '管理员', requiresAuth: true }
      },
      {
        path: 'asset-orders',
        name: 'AssetOrders',
        component: () => import('@/views/AssetOrders/AssetOrders.vue'),
        meta: { title: '资产工单', requiresAuth: true }
      },

    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '404', requiresAuth: false }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/Login/ForgotPasswordView.vue')
  },
]

// ... 路由守卫保持不变 ...

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 }
  }
})

// 路由守卫：需要认证的页面未登录时重定向到登录页（直接基于 token 判断）
router.beforeEach((to) => {
  const requiresAuth = to.meta.requiresAuth as boolean
  if (!requiresAuth) return true

  const token = getAccessToken()
  if (token) return true

  return { name: 'Login', query: { redirect: to.fullPath } }
})

export default router
