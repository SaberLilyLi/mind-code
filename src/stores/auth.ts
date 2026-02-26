import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, logout } from '@/api/auth'
import { saveAccessToken, getAccessToken, getCurrentUser, isAuthenticated } from '@/utils/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<any>(null)
  const token = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 初始化时从 localStorage 恢复状态
  const init = () => {
    const storedToken = getAccessToken()
    if (storedToken) {
      token.value = storedToken
      user.value = getCurrentUser()
    }
  }

  // 登录方法
  const loginAction = async (email: string, password: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await login({ email, password })

      // 保存 token 到 localStorage
      saveAccessToken(response.token)

      // 更新状态
      token.value = response.token
      user.value = {
        id: response._id,
        email: response.email,
        username: response.username
      }

      return { success: true }
    } catch (err) {
      error.value = '登录失败，请检查您的邮箱和密码'
      console.error('Login error:', err)
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  // 登出方法
  const logoutAction = async () => {
    try {
      await logout()
      token.value = null
      user.value = null
      localStorage.removeItem('token')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  // 检查是否已登录
  const isUserAuthenticated = computed(() => {
    return isAuthenticated()
  })

  // 获取当前用户
  const getCurrentUserStore = computed(() => {
    return user.value
  })

  // 重置错误
  const resetError = () => {
    error.value = null
  }

  init() // 初始化状态

  return {
    user,
    token,
    loading,
    error,
    isUserAuthenticated,
    getCurrentUserStore,
    loginAction,
    logoutAction,
    resetError
  }
})
