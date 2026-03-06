import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, logout, register } from '@/api/auth'  // 确保已导入 register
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

  // 确保 init() 方法在应用启动时被调用
  init()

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
        username: response.username,
        role: response.role || 'user',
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

  // 新增：注册方法（支持头像）
  const registerAction = async (
    username: string,
    email: string,
    password: string,
    avatarFile?: File | null
  ) => {
    loading.value = true
    error.value = null

    try {
      // 调用后端注册API
      const response = await register({ username, email, password, avatarFile })

      // 保存 token 到 localStorage
      saveAccessToken(response.token)

      // 更新状态
      token.value = response.token
      user.value = {
        id: response._id,
        email: response.email,
        username: response.username,
        avatarUrl: response.avatarUrl,
        role: response.role || 'user',
      }

      return { success: true }
    } catch (err) {
      error.value = '注册失败，请检查信息'
      console.error('Register error:', err)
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

  // 检查是否已登录（优先使用内存中的 token，兼容 localStorage）
  const isUserAuthenticated = computed(() => {
    return !!token.value || isAuthenticated()
  })

  // 获取当前用户
  const getCurrentUserStore = computed(() => {
    return user.value
  })

  // 重置错误
  const resetError = () => {
    error.value = null
  }

  return {
    user,
    token,
    loading,
    error,
    isUserAuthenticated,
    getCurrentUserStore,
    loginAction,
    logoutAction,
    registerAction, // ✅ 已添加注册方法
    resetError
  }
})
