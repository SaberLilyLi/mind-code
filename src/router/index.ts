import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Layout from '@/views/Layout.vue'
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

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth as boolean
  const isLoginPage = to.name === 'Login'

  // 如果不需要认证，直接通过
  if (!requiresAuth) {
    next()
    return
  }
  console.log('Route requires authentication:', authStore.isUserAuthenticated)
  // 如果需要认证
  if (authStore.isUserAuthenticated) {
    // 已登录，允许访问
    next()
  } else {
    // 未登录，重定向到登录页（但排除登录页本身）
    console.log(isLoginPage)
    if (!isLoginPage) {
      next()
    } else {
      // 如果已经在登录页，允许通过（避免循环）
      next()
    }
  }
})

export default router
